'use client';

import type { UseFormReturn } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { Label, Switch, Textarea } from '@payezy/ui';
import type { JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { FieldError } from '../FieldError';

import { LinkedInBoardRow } from './LinkedInBoardRow';

interface Props {
  form: UseFormReturn<JobWizardFormData>;
  /** PE-366 — invoked when the user clicks the LinkedIn connect/reconnect CTA. */
  onConnectLinkedIn?: () => void;
}

// PE-264 — LinkedIn is rendered as a separate state-aware row (LinkedInBoardRow)
// because it is the only board backed by a real integration as of the
// Integrations Platform v1. Other boards stay static placeholders until their
// respective integrations land in a future epic.
const STATIC_JOB_BOARDS = [
  { value: 'indeed', label: 'Indeed' },
  { value: 'reed', label: 'Reed' },
  { value: 'totaljobs', label: 'Totaljobs' },
  { value: 'cv_library', label: 'CV Library' },
  { value: 'glassdoor', label: 'Glassdoor' },
] as const;

const LINKEDIN_BOARD_VALUE = 'linkedin';

export function PublishingStep({ form, onConnectLinkedIn }: Props) {
  const { control, trigger, formState: { errors } } = form;

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-gray-900">Publishing</h2>

      {/* Publish to Careers Page */}
      <div className="bg-white rounded-xl border border-gray-100 px-5 py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-800">Publish to Careers Page</p>
            <p className="text-xs text-gray-400 mt-0.5">
              Show this job on your public careers page
            </p>
          </div>
          <Controller
            control={control}
            name="publishToCareersPage"
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </div>
      </div>

      {/* Job Boards */}
      <div className="space-y-3">
        <Label className="text-sm font-semibold text-gray-700">Job Boards</Label>
        <p className="text-xs text-gray-400">
          Select boards to publish this job to. At least one board is required to publish.
        </p>

        <Controller
          control={control}
          name="jobBoards"
          render={({ field }) => {
            const selected = field.value ?? [];

            const toggleBoard = (boardValue: string) => {
              if (selected.includes(boardValue)) {
                field.onChange(selected.filter((b) => b !== boardValue));
              } else {
                field.onChange([...selected, boardValue]);
              }
              void trigger('jobBoards');
            };

            const linkedInSelected = selected.includes(LINKEDIN_BOARD_VALUE);

            return (
              <div className="space-y-3">
                {/* PE-264 — LinkedIn row reflects live integration status from the
                    overview API. State-disabled when LinkedIn isn't CONNECTED. */}
                <LinkedInBoardRow
                  selected={linkedInSelected}
                  onToggle={() => toggleBoard(LINKEDIN_BOARD_VALUE)}
                  onConnect={onConnectLinkedIn}
                />
                {/* Other boards stay static placeholders until their integrations land. */}
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Not Connected
                </p>
                <div className="flex flex-wrap gap-2">
                  {STATIC_JOB_BOARDS.map((board) => {
                    const isSelected = selected.includes(board.value);
                    return (
                      <button
                        key={board.value}
                        type="button"
                        onClick={() => toggleBoard(board.value)}
                        className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                          isSelected
                            ? 'border-primary bg-primary/5 text-primary'
                            : 'border-gray-200 text-gray-500 hover:border-gray-300'
                        }`}
                      >
                        {board.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }}
        />

        <FieldError error={errors.jobBoards} />
      </div>

      {/* Internal Notes */}
      <div className="space-y-1.5">
        <Label className="text-sm font-semibold text-gray-700">Internal Notes</Label>
        <Controller
          control={control}
          name="internalNotes"
          render={({ field }) => (
            <Textarea
              value={field.value ?? ''}
              onChange={(e) => { field.onChange(e); void trigger('internalNotes'); }}
              placeholder="Notes visible only to the hiring team..."
              className="rounded-xl min-h-[100px]"
            />
          )}
        />
        <FieldError error={errors.internalNotes} />
      </div>
    </div>
  );
}
