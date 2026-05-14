/**
 * Unit tests: FieldError
 *
 * FieldError is a small shared component used across all wizard steps
 * to render inline validation messages in a consistent style.
 */
import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FieldError } from '../FieldError';

describe('FieldError', () => {
  it('renders nothing when error is undefined', () => {
    const { container } = render(<FieldError error={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders the error message when provided', () => {
    render(<FieldError error={{ message: 'Job Title is required' }} />);
    expect(screen.getByText('Job Title is required')).toBeInTheDocument();
  });

  it('renders inside a <p> element', () => {
    render(<FieldError error={{ message: 'Some error' }} />);
    expect(screen.getByText('Some error').tagName).toBe('P');
  });

  it('applies text-red-500 class', () => {
    render(<FieldError error={{ message: 'Error' }} />);
    expect(screen.getByText('Error').className).toContain('text-red-500');
  });

  it('applies font-medium class', () => {
    render(<FieldError error={{ message: 'Error' }} />);
    expect(screen.getByText('Error').className).toContain('font-medium');
  });

  it('applies text-xs class', () => {
    render(<FieldError error={{ message: 'Error' }} />);
    expect(screen.getByText('Error').className).toContain('text-xs');
  });

  it('renders different messages correctly', () => {
    const { rerender } = render(<FieldError error={{ message: 'Minimum 3 characters' }} />);
    expect(screen.getByText('Minimum 3 characters')).toBeInTheDocument();

    rerender(<FieldError error={{ message: 'Maximum 120 characters' }} />);
    expect(screen.getByText('Maximum 120 characters')).toBeInTheDocument();
  });
});
