import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocationForm, Checkbox, EMPTY_FORM, normalizeField, getFieldError, type LocationFormData } from '../LocationForm';

vi.mock('@payezy/ui', () => ({
  Button: ({
    children,
    onClick,
    disabled,
    ...rest
  }: React.ButtonHTMLAttributes<HTMLButtonElement> & { children?: React.ReactNode }) => (
    <button onClick={onClick} disabled={disabled} {...rest}>
      {children}
    </button>
  ),
  Input: React.forwardRef(
    (props: React.InputHTMLAttributes<HTMLInputElement>, ref: React.Ref<HTMLInputElement>) => (
      <input ref={ref} {...props} />
    ),
  ),
  Label: ({ children }: { children: React.ReactNode }) => <label>{children}</label>,
  Select: ({
    onValueChange,
    children,
  }: {
    value: string;
    onValueChange: (v: string) => void;
    children: React.ReactNode;
  }) => <div onClick={() => onValueChange('Germany')}>{children}</div>,
  SelectTrigger: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectItem: ({ value, children }: { value: string; children: React.ReactNode }) => (
    <option value={value}>{children}</option>
  ),
}));

const FILLED_FORM: LocationFormData = { ...EMPTY_FORM, name: 'London HQ' };

function renderForm(
  overrides: Partial<Parameters<typeof LocationForm>[0]> = {},
  form: LocationFormData = FILLED_FORM,
) {
  return render(
    <LocationForm
      form={form}
      onChange={vi.fn()}
      onSubmit={vi.fn()}
      onCancel={vi.fn()}
      saving={false}
      submitLabel="Save"
      {...overrides}
    />,
  );
}

describe('LocationForm', () => {
  describe('field rendering', () => {
    it('renders the Location Name label', () => {
      renderForm();
      expect(screen.getByText(/Location Name/)).toBeInTheDocument();
    });

    it('renders the Address label', () => {
      renderForm();
      expect(screen.getByText('Address')).toBeInTheDocument();
    });

    it('renders City, Postcode, and Country labels', () => {
      renderForm();
      expect(screen.getByText('City')).toBeInTheDocument();
      expect(screen.getByText('Postcode')).toBeInTheDocument();
      expect(screen.getByText('Country')).toBeInTheDocument();
    });

    it('renders the submit button with the given label', () => {
      renderForm({ submitLabel: 'Add Location' });
      expect(screen.getByText('Add Location')).toBeInTheDocument();
    });

    it('renders the Cancel button', () => {
      renderForm();
      expect(screen.getByText('Cancel')).toBeInTheDocument();
    });
  });

  describe('submit button state', () => {
    it('is disabled when name is empty', () => {
      renderForm({}, EMPTY_FORM);
      expect(screen.getByText('Save')).toBeDisabled();
    });

    it('is enabled when name is non-empty', () => {
      renderForm();
      expect(screen.getByText('Save')).not.toBeDisabled();
    });

    it('is disabled when saving=true', () => {
      renderForm({ saving: true });
      expect(screen.getByText('Saving…')).toBeDisabled();
    });

    it('shows "Saving…" text while saving', () => {
      renderForm({ saving: true });
      expect(screen.getByText('Saving…')).toBeInTheDocument();
    });
  });

  describe('interactions', () => {
    it('calls onChange with "name" key when name input changes', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      renderForm({ onChange }, EMPTY_FORM);
      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[0]!, 'X');
      expect(onChange).toHaveBeenCalledWith('name', expect.stringContaining('X'));
    });

    it('calls onChange with "street" key when address input changes', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      renderForm({ onChange });
      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[1]!, 'A');
      expect(onChange).toHaveBeenCalledWith('street', expect.stringContaining('A'));
    });

    it('calls onSubmit when the submit button is clicked', async () => {
      const onSubmit = vi.fn();
      const user = userEvent.setup();
      renderForm({ onSubmit });
      await user.click(screen.getByText('Save'));
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    it('calls onCancel when the Cancel button is clicked', async () => {
      const onCancel = vi.fn();
      const user = userEvent.setup();
      renderForm({ onCancel });
      await user.click(screen.getByText('Cancel'));
      expect(onCancel).toHaveBeenCalledTimes(1);
    });
  });
});

describe('Checkbox', () => {
  it('renders the label text', () => {
    render(<Checkbox checked={false} onChange={vi.fn()} label="Test label" />);
    expect(screen.getByText('Test label')).toBeInTheDocument();
  });

  it('calls onChange with true when unchecked checkbox is clicked', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Checkbox checked={false} onChange={onChange} label="HQ" />);
    await user.click(screen.getByRole('button'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('calls onChange with false when checked checkbox is clicked', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Checkbox checked={true} onChange={onChange} label="HQ" />);
    await user.click(screen.getByRole('button'));
    expect(onChange).toHaveBeenCalledWith(false);
  });
});

describe('normalizeField', () => {
  it('title-cases a location name', () => {
    expect(normalizeField('name', 'london hq')).toBe('London Hq');
  });

  it('title-cases a city', () => {
    expect(normalizeField('city', 'new york')).toBe('New York');
  });

  it('title-cases a street address', () => {
    expect(normalizeField('street', '42 baker street')).toBe('42 Baker Street');
  });

  it('returns empty string for empty input', () => {
    expect(normalizeField('name', '')).toBe('');
    expect(normalizeField('postalCode', '')).toBe('');
  });

  it('formats a spaceless valid postcode into canonical "AA9 9AA" form', () => {
    expect(normalizeField('postalCode', 'ol36bd')).toBe('OL3 6BD');
  });

  it('leaves an already-canonical postcode unchanged', () => {
    expect(normalizeField('postalCode', 'OL3 6BD')).toBe('OL3 6BD');
  });

  it('falls back to uppercase for an invalid postcode', () => {
    expect(normalizeField('postalCode', 'notvalid')).toBe('NOTVALID');
  });
});

describe('getFieldError', () => {
  it('returns "Location name is required" when name is empty', () => {
    expect(getFieldError('name', '')).toBe('Location name is required');
  });

  it('returns no error when name has letters', () => {
    expect(getFieldError('name', 'London HQ')).toBe('');
  });

  it('returns letter error when street has only digits', () => {
    expect(getFieldError('street', '123')).toBe('Must contain at least one letter');
  });

  it('returns no error when street is empty (optional field)', () => {
    expect(getFieldError('street', '')).toBe('');
  });

  it('returns postcode error for an invalid postcode', () => {
    expect(getFieldError('postalCode', 'NOTAPOSTCODE')).toBe('Please enter a valid UK postcode (e.g. OL3 6BD)');
  });

  it('returns no error for a valid postcode', () => {
    expect(getFieldError('postalCode', 'OL3 6BD')).toBe('');
  });

  it('returns no error when postcode is empty (optional field)', () => {
    expect(getFieldError('postalCode', '')).toBe('');
  });
});
