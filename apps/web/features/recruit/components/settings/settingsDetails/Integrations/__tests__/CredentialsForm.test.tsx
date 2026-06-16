/**
 * PE-279 — CredentialsForm tests.
 *
 * Renders from the ICLOUD_CALENDAR provider's credentialsSchema (the real
 * contract — PE-286 is the framework's first live consumer), asserting the
 * password-mask + label override carried in the
 * `.describe('{"widget":"password","label":"App-Specific Password"}')` JSON
 * tag, submit forwarding, and that the required fields block an empty submit.
 */

import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { INTEGRATION_PROVIDER_REGISTRY } from '@payezy/contracts';

import CredentialsForm from '../CredentialsForm';

const SCHEMA = INTEGRATION_PROVIDER_REGISTRY.ICLOUD_CALENDAR.credentialsSchema!;

describe('CredentialsForm (PE-279)', () => {
  it('renders the App-Specific Password field as a masked password input with its label', () => {
    render(<CredentialsForm schema={SCHEMA} onSubmit={vi.fn()} formId="t-cred-form" />);
    const pw = screen.getByLabelText(/app-specific password/i) as HTMLInputElement;
    expect(pw).toBeInTheDocument();
    expect(pw.type).toBe('password');
    // Apple ID renders as its own labelled field.
    expect(screen.getByLabelText(/apple id/i)).toBeInTheDocument();
  });

  it('submits the typed credentials bag', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<CredentialsForm schema={SCHEMA} onSubmit={onSubmit} formId="t-cred-form" />);

    await user.type(screen.getByLabelText(/apple id/i), 'me@icloud.com');
    await user.type(screen.getByLabelText(/app-specific password/i), 'abcd-efgh-ijkl-mnop');
    fireEvent.submit(document.getElementById('t-cred-form') as HTMLFormElement);

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      appleId: 'me@icloud.com',
      appPassword: 'abcd-efgh-ijkl-mnop',
    });
  });

  it('blocks submit when the required fields are empty', async () => {
    const onSubmit = vi.fn();
    render(<CredentialsForm schema={SCHEMA} onSubmit={onSubmit} formId="t-cred-form" />);

    fireEvent.submit(document.getElementById('t-cred-form') as HTMLFormElement);

    // zod email()/regex() fail on empty input → the resolver blocks the handler.
    await waitFor(() => {
      expect(screen.getByLabelText(/apple id/i)).toBeInTheDocument();
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
