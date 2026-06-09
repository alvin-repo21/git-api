/**
 * PE-279 — CredentialsForm tests.
 *
 * Drives the form from a local credentialsSchema (a plain ZodObject of ZodString
 * leaves — the shape the registry stores), asserting the password mask + the
 * label override carried in the `.describe('{"widget":"password","label":"API
 * Key"}')` JSON tag, submit forwarding, and that a required field blocks an
 * empty submit.
 */

import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { z } from 'zod';

import CredentialsForm from '../CredentialsForm';

const SCHEMA = z.object({
  apiKey: z.string().min(1).describe('{"widget":"password","label":"API Key"}'),
});

describe('CredentialsForm (PE-279)', () => {
  it('renders the apiKey field as a masked password input with its label', () => {
    render(<CredentialsForm schema={SCHEMA} onSubmit={vi.fn()} formId="t-cred-form" />);
    const input = screen.getByLabelText(/api key/i) as HTMLInputElement;
    expect(input).toBeInTheDocument();
    expect(input.type).toBe('password');
  });

  it('submits the typed credentials bag', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<CredentialsForm schema={SCHEMA} onSubmit={onSubmit} formId="t-cred-form" />);

    await user.type(screen.getByLabelText(/api key/i), 'valid-test-key');
    fireEvent.submit(document.getElementById('t-cred-form') as HTMLFormElement);

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({ apiKey: 'valid-test-key' });
  });

  it('blocks submit when the required apiKey is empty', async () => {
    const onSubmit = vi.fn();
    render(<CredentialsForm schema={SCHEMA} onSubmit={onSubmit} formId="t-cred-form" />);

    fireEvent.submit(document.getElementById('t-cred-form') as HTMLFormElement);

    // zod min(1) fails → the resolver blocks the submit handler.
    await waitFor(() => {
      expect(screen.getByLabelText(/api key/i)).toBeInTheDocument();
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
