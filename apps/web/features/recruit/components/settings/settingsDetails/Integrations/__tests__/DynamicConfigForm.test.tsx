/**
 * PE-261 — DynamicConfigForm tests.
 *
 * Covers Jira AC "Configure modal renders form from `configSchema` and
 * round-trips through PUT /config" — we feed in the LinkedIn schema from
 * `@payezy/contracts` (the only v1-enabled provider) and assert that the
 * three fields render with the right control types, and that submit
 * validates + emits the parsed value.
 */

import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { INTEGRATION_PROVIDER_REGISTRY } from '@payezy/contracts';
import { z } from 'zod';

import DynamicConfigForm from '../DynamicConfigForm';

const LINKEDIN_SCHEMA = INTEGRATION_PROVIDER_REGISTRY.LINKEDIN.configSchema;
const GOOGLE_CALENDAR_SCHEMA = INTEGRATION_PROVIDER_REGISTRY.GOOGLE_CALENDAR.configSchema;

describe('DynamicConfigForm — LinkedIn schema', () => {
  it('renders three labelled fields from the schema', () => {
    render(
      <DynamicConfigForm
        schema={LINKEDIN_SCHEMA}
        initialConfig={{}}
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.getByLabelText(/default post template/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/post on behalf of/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/append hashtags/i)).toBeInTheDocument();
  });

  it('pre-fills fields from initialConfig', () => {
    render(
      <DynamicConfigForm
        schema={LINKEDIN_SCHEMA}
        initialConfig={{
          defaultPostTemplate: 'We are hiring a {{role}} — apply now.',
          postOnBehalfOf: 'HIRING_MANAGER',
          appendHashtags: ['Hiring', 'Jobs'],
        }}
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.getByLabelText(/default post template/i)).toHaveValue(
      'We are hiring a {{role}} — apply now.',
    );
    expect(screen.getByLabelText(/append hashtags/i)).toHaveValue('Hiring, Jobs');
  });

  it('rejects submit when defaultPostTemplate is empty (Zod min(1))', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <DynamicConfigForm
        schema={LINKEDIN_SCHEMA}
        initialConfig={{}}
        onSubmit={onSubmit}
        formId="t-form"
      />,
    );
    // Trigger submit by dispatching a submit event on the form
    const form = document.getElementById('t-form') as HTMLFormElement;
    fireEvent.submit(form);
    await waitFor(() => {
      expect(onSubmit).not.toHaveBeenCalled();
    });
    // Silence the unused-var lint by using `user` once.
    void user;
  });

  it('parses hashtags chips on submit (comma-separated → string[])', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <DynamicConfigForm
        schema={LINKEDIN_SCHEMA}
        initialConfig={{
          defaultPostTemplate: 'hire {{role}}',
          postOnBehalfOf: 'PUBLISHER',
          appendHashtags: [],
        }}
        onSubmit={onSubmit}
        formId="t-form"
      />,
    );

    const hashtagsInput = screen.getByLabelText(/append hashtags/i) as HTMLInputElement;
    await user.clear(hashtagsInput);
    await user.type(hashtagsInput, 'Hiring, Remote, UK');

    const form = document.getElementById('t-form') as HTMLFormElement;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledOnce();
    });
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      defaultPostTemplate: 'hire {{role}}',
      postOnBehalfOf: 'PUBLISHER',
      appendHashtags: ['Hiring', 'Remote', 'UK'],
    });
  });
});

describe('DynamicConfigForm — Google Calendar schema (ZodDefault unwrap)', () => {
  // Regression for the bug where `z.boolean().default(true)` rendered as a
  // free-text JSON textarea instead of a Switch (introspector didn't unwrap
  // ZodDefault). First surfaced when the Google Calendar Configure drawer
  // shipped via PE-284.

  it('renders the autoCreateMeetLink field as a Switch (role=switch)', () => {
    render(
      <DynamicConfigForm
        schema={GOOGLE_CALENDAR_SCHEMA}
        initialConfig={{}}
        onSubmit={vi.fn()}
      />,
    );
    const toggle = screen.getByRole('switch', { name: /auto create meet link/i });
    expect(toggle).toBeInTheDocument();
  });

  it('seeds the toggle ON from `.default(true)` when initialConfig is empty', () => {
    render(
      <DynamicConfigForm
        schema={GOOGLE_CALENDAR_SCHEMA}
        initialConfig={{}}
        onSubmit={vi.fn()}
      />,
    );
    const toggle = screen.getByRole('switch', { name: /auto create meet link/i });
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });

  it('honours explicit initialConfig value over schema default', () => {
    render(
      <DynamicConfigForm
        schema={GOOGLE_CALENDAR_SCHEMA}
        initialConfig={{ autoCreateMeetLink: false }}
        onSubmit={vi.fn()}
      />,
    );
    const toggle = screen.getByRole('switch', { name: /auto create meet link/i });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
  });

  it('emits the boolean (not a string) on submit', async () => {
    const onSubmit = vi.fn();
    render(
      <DynamicConfigForm
        schema={GOOGLE_CALENDAR_SCHEMA}
        initialConfig={{ autoCreateMeetLink: true }}
        onSubmit={onSubmit}
        formId="g-form"
      />,
    );
    const form = document.getElementById('g-form') as HTMLFormElement;
    fireEvent.submit(form);
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledOnce();
    });
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({ autoCreateMeetLink: true });
  });
});

describe('DynamicConfigForm — password widget (PE-279)', () => {
  it('renders a field tagged {"widget":"password"} as a masked input with the label override', () => {
    const schema = z.object({
      apiKey: z.string().min(1).describe('{"widget":"password","label":"API Key"}'),
    });
    render(<DynamicConfigForm schema={schema} initialConfig={{}} onSubmit={vi.fn()} />);
    const input = screen.getByLabelText(/api key/i) as HTMLInputElement;
    expect(input.type).toBe('password');
  });
});
