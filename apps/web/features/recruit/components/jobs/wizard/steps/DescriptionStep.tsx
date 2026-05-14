'use client';

import type { UseFormReturn } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { Sparkles } from 'lucide-react';
import { Button } from '@payezy/ui';
import type { JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { RichTextEditor } from '../RichTextEditor';
import { FieldError } from '../FieldError';

interface Props {
  form: UseFormReturn<JobWizardFormData>;
}

export function DescriptionStep({ form }: Props) {
  const {
    control,
    trigger,
    formState: { errors },
  } = form;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Description</h2>
        <Button variant="primary" size="sm" disabled>
          <Sparkles className="h-3.5 w-3.5" />
          Generate with AI
        </Button>
      </div>

      <p className="text-sm text-gray-500">
        Write your job description manually or use AI to generate one instantly.
      </p>

      {/* Job Description */}
      <div id="description" className="space-y-1.5">
        <label className="text-sm font-semibold text-gray-700">
          Job Description <span className="text-red-500">*</span>
        </label>
        <Controller
          control={control}
          name="description"
          render={({ field, fieldState }) => (
            <RichTextEditor
              value={field.value}
              onChange={(html) => {
                field.onChange(html);
                if (fieldState.isTouched || fieldState.invalid) void trigger('description');
              }}
              onBlur={() => { field.onBlur(); void trigger('description'); }}
              placeholder="Describe the role, responsibilities, and what success looks like..."
              error={!!errors.description}
            />
          )}
        />
        <FieldError error={errors.description} />
      </div>

      {/* Requirements */}
      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-gray-700">Requirements</label>
        <Controller
          control={control}
          name="requirements"
          render={({ field }) => (
            <RichTextEditor
              value={field.value ?? ''}
              onChange={field.onChange}
              placeholder="List the skills, experience, and qualifications required..."
            />
          )}
        />
      </div>

      {/* Benefits */}
      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-gray-700">Benefits</label>
        <Controller
          control={control}
          name="benefits"
          render={({ field }) => (
            <RichTextEditor
              value={field.value ?? ''}
              onChange={field.onChange}
              placeholder="List the benefits and perks of this role..."
            />
          )}
        />
      </div>
    </div>
  );
}
