/**
 * Button — base interactive element
 *
 * Uses class-variance-authority (cva) to manage variants.
 * TypeScript infers valid variant values from the cva definition —
 * passing an invalid variant is a compile-time error.
 *
 * Usage:
 *   <Button variant="primary" size="md" onClick={...}>Save</Button>
 *   <Button variant="danger" size="sm" disabled>Delete</Button>
 */

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../lib/utils';

const buttonVariants = cva(
  // Base styles applied to every button variant
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-bold text-[13px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        // Indigo → violet gradient — primary CTAs (Post Job, Save, Create)
        primary:
          'bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] text-white hover:opacity-90 shadow-sm',
        // White with indigo border — secondary actions (Cancel, Back)
        secondary: 'bg-surface text-primary border border-primary hover:bg-subtle',
        // Transparent — tertiary actions in toolbars, icon buttons
        ghost: 'text-foreground-muted hover:bg-subtle hover:text-foreground',
        // Red — destructive actions (Delete, Remove, Reject)
        danger: 'bg-danger text-white hover:opacity-90',
        // Inline text link style
        link: 'text-primary underline-offset-4 hover:underline p-0 h-auto',
        // Outline — gray border, white bg, neutral text
        outline: 'bg-white text-[#374151] border border-[#e5e7eb] hover:bg-[#f9fafb]',
        // Black text link style
        black: 'text-white bg-black underline-offset-4 hover:opacity-90 shadow-sm',
        // White text link style
        white: 'text-black bg-white underline-offset-4 hover:opacity-90 shadow-sm',
      },
      size: {
        sm: 'h-8 px-3 rounded-button text-xs',
        md: 'h-10 px-4 rounded-button',
        lg: 'h-12 px-6 rounded-button text-sm',
        icon: 'h-10 w-10 rounded-button',
        job: 'h-[35.5px] py-2 px-4 rounded-lg font-semibold',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  /**
   * If true, renders the button's child element directly via Radix Slot.
   * Use this when you want a custom element (e.g. Next.js <Link>) to
   * receive button styling without wrapping it in a <button> tag.
   */
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
