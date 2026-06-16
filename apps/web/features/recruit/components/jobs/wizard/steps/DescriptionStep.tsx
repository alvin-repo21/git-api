'use client';

import type { UseFormReturn } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { Sparkles, Loader2 } from 'lucide-react';
import sanitizeHtml from 'sanitize-html';
import { Button } from '@payezy/ui';
import type { JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { RichTextEditor } from '../RichTextEditor';
import { FieldError } from '../FieldError';
import { useGenerateJobDescription } from '../../../../hooks/useGenerateJobDescription';
import { useUiStore } from '../../../../stores/uiStore';
import type { GenerateJobDescriptionPayload } from '../../../../api/jobs';

interface Props {
  form: UseFormReturn<JobWizardFormData>;
}

// PE-401: allowlist for AI-generated description HTML — only the tags the
// rich-text editor renders. Everything else (scripts, links, styles) is dropped.
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h3', 'ul', 'ol', 'li'],
  allowedAttributes: {},
};

export function DescriptionStep({ form }: Props) {
  const {
    control,
    trigger,
    getValues,
    setValue,
    watch,
    formState: { errors },
  } = form;

  const addToast = useUiStore((s) => s.addToast);
  const { mutate: generate, isPending } = useGenerateJobDescription();

  // Title drives the generation; disable the button until it's entered.
  const title = watch('title');

  function handleGenerate() {
    const v = getValues();
    if (!v.title?.trim()) {
      addToast({
        type: 'error',
        title: 'Add a job title first',
        description: 'Enter the job title so AI can tailor the description.',
      });
      return;
    }

    const payload: GenerateJobDescriptionPayload = {
      title: v.title.trim(),
      ...(v.employmentType ? { jobType: v.employmentType } : {}),
      ...(v.workModel ? { workModel: v.workModel } : {}),
      ...(v.experienceLevel ? { experienceLevel: v.experienceLevel } : {}),
      ...(v.officeLocation ? { location: v.officeLocation } : {}),
    };

    generate(payload, {
      onSuccess: (res) => {
        // Populate each box with its own section (PE-401), sanitising every fragment.
        setValue('description', sanitizeHtml(res.description, SANITIZE_OPTIONS), {
          shouldValidate: true,
          shouldDirty: true,
        });
        if (res.requirements) {
          setValue('requirements', sanitizeHtml(res.requirements, SANITIZE_OPTIONS), {
            shouldDirty: true,
          });
        }
        if (res.benefits) {
          setValue('benefits', sanitizeHtml(res.benefits, SANITIZE_OPTIONS), {
            shouldDirty: true,
          });
        }
        addToast({
          type: 'success',
          title: 'Description generated',
          description: 'Review the description, requirements and benefits before publishing.',
        });
      },
      onError: () => {
        addToast({
          type: 'error',
          title: "Couldn't generate a description",
          description: 'The AI service is unavailable right now — please try again or write it manually.',
        });
      },
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Description</h2>
        <Button
          variant="primary"
          size="sm"
          onClick={handleGenerate}
          disabled={isPending || !title?.trim()}
        >
          {isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          {isPending ? 'Generating…' : 'Generate with AI'}
        </Button>
      </div>

      <p className="text-sm text-gray-500">
        Write your job description manually, or enter the job title and let AI draft one for you to
        review.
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
              onBlur={() => {
                field.onBlur();
                void trigger('description');
              }}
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
