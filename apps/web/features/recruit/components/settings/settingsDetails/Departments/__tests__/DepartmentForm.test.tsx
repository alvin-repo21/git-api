import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DepartmentForm, normalizeDeptName, EMPTY_FORM, type DepartmentFormData } from '../DepartmentForm';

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
}));

const FILLED_FORM: DepartmentFormData = { ...EMPTY_FORM, name: 'Engineering' };

function renderForm(
  overrides: Partial<Parameters<typeof DepartmentForm>[0]> = {},
  form: DepartmentFormData = FILLED_FORM,
) {
  return render(
    <DepartmentForm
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

describe('DepartmentForm', () => {
  describe('field rendering', () => {
    it('renders the Department Name label', () => {
      renderForm();
      expect(screen.getByText(/Department Name/)).toBeInTheDocument();
    });

    it('renders the name input with the form value', () => {
      renderForm();
      expect(screen.getByDisplayValue('Engineering')).toBeInTheDocument();
    });

    it('renders the submit button with the given label', () => {
      renderForm({ submitLabel: 'Add Department' });
      expect(screen.getByText('Add Department')).toBeInTheDocument();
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
    it('calls onChange with updated name when the name input changes', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      renderForm({ onChange }, EMPTY_FORM);
      await user.type(screen.getByRole('textbox'), 'E');
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ name: expect.stringContaining('E') }));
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

describe('normalizeDeptName', () => {
  it('title-cases a department name', () => {
    expect(normalizeDeptName('research and development')).toBe('Research And Development');
  });

  it('lowercases ALLCAPS input to Title Case (PE-324)', () => {
    expect(normalizeDeptName('ENGINEERING')).toBe('Engineering');
  });

  it('handles names with special characters — ampersand-joined tokens become one word', () => {
    // \b\w\S* treats 'r&d' as a single token: 'R' + '&d'.toLowerCase() = 'R&d'.
    // Acronyms like R&D should be entered as-is after normalisation.
    expect(normalizeDeptName('r&d')).toBe('R&d');
  });

  it('returns empty string for empty input', () => {
    expect(normalizeDeptName('')).toBe('');
  });

  it('trims leading and trailing whitespace', () => {
    expect(normalizeDeptName('  engineering  ')).toBe('Engineering');
  });
});
