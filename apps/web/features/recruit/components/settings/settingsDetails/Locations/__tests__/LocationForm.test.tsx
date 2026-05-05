import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LocationForm, Checkbox, EMPTY_FORM, type LocationFormData } from '../LocationForm';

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

    it('renders the company headquarters checkbox', () => {
      renderForm();
      expect(screen.getByText('This is the company headquarters')).toBeInTheDocument();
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
