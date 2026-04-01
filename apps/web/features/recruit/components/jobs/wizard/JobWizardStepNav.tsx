'use client';

import type { UseFormReturn } from 'react-hook-form';
import type { JobWizardFormData } from '../../../schemas/job-wizard.schema';
import type { WizardStepConfig } from './wizard.types';
import { cn } from '@payezy/ui';

interface JobWizardStepNavProps {
  steps: readonly WizardStepConfig[];
  activeStep: number;
  onStepClick: (index: number) => void;
  form: UseFormReturn<JobWizardFormData>;
}

export function JobWizardStepNav({ steps, activeStep, onStepClick, form }: JobWizardStepNavProps) {
  const { formState: { errors } } = form;

  return (
    <nav className="space-y-1">
      {steps.map((step, index) => {
        const isActive = index === activeStep;
        const hasErrors = step.fields.some((field) => field in errors);

        return (
          <button
            key={step.id}
            type="button"
            onClick={() => onStepClick(index)}
            className={cn(
              'w-full text-left px-4 py-3 rounded-xl text-[13px] font-semibold transition-all relative',
              isActive
                ? 'bg-white text-primary shadow-sm border-l-3 border-primary'
                : 'text-gray-500 hover:text-gray-700 hover:bg-white/60',
            )}
          >
            <span className="flex items-center gap-2.5">
              <step.icon className="h-4 w-4 shrink-0" />
              {step.label}
              {hasErrors && !isActive && (
                <span className="ml-auto w-2 h-2 rounded-full bg-red-500 shrink-0" />
              )}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
