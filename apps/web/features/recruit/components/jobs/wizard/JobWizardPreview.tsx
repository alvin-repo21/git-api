'use client';

import { useWatch, type UseFormReturn } from 'react-hook-form';
import { Badge, Progress, Separator } from '@payezy/ui';
import { Check, Circle, Eye, Link2 } from 'lucide-react';
import { useDateTimeFormat } from '@/features/recruit/hooks/useDateTimeFormat';
import type { JobWizardFormData } from '../../../schemas/job-wizard.schema';

interface JobWizardPreviewProps {
  form: UseFormReturn<JobWizardFormData>;
}

const WORK_MODEL_LABELS: Record<string, string> = {
  ON_SITE: 'On-site',
  HYBRID: 'Hybrid',
  REMOTE: 'Remote',
};

const EMPLOYMENT_LABELS: Record<string, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  TEMPORARY: 'Temporary',
  INTERNSHIP: 'Internship',
};

function computeCompletion(values: Record<string, unknown>): number {
  const title = values.title as string | undefined;
  const description = values.description as string | undefined;
  const departmentId = values.departmentId as string | undefined;
  const hiringTeam = values.hiringTeam as unknown[] | undefined;
  const jobBoards = values.jobBoards as string[] | undefined;

  const checks = [
    !!title,
    !!description && description.length >= 100,
    !!departmentId,
    hiringTeam && hiringTeam.length > 0,
    jobBoards && jobBoards.length > 0,
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
}

export function JobWizardPreview({ form }: JobWizardPreviewProps) {
  const values = useWatch({ control: form.control });
  const { formatDate } = useDateTimeFormat();

  const title = values.title || 'Untitled Role';
  const workModel = values.workModel ? WORK_MODEL_LABELS[values.workModel] ?? values.workModel : '';
  const employmentType = values.employmentType ? EMPLOYMENT_LABELS[values.employmentType] ?? values.employmentType : '';
  const completion = computeCompletion(values as Record<string, unknown>);

  const checklist = [
    { label: 'Job title', done: !!values.title },
    { label: 'Description', done: !!values.description && values.description.length >= 100 },
    { label: 'Department', done: !!values.departmentId },
    { label: 'Hiring team', done: (values.hiringTeam?.length ?? 0) > 0 },
    { label: 'Job board', done: (values.jobBoards?.length ?? 0) > 0 },
  ];

  return (
    <div className="space-y-4">
      {/* Preview Card */}
      <div className="bg-white rounded-[20px] shadow-sm p-5">
        <p className="text-xs font-bold text-primary uppercase tracking-wider mb-3">Preview</p>

        <h3 className="text-lg font-bold text-gray-300 leading-snug break-words">
          {values.title ? (
            <span className="text-gray-900">{title}</span>
          ) : (
            'Untitled Role'
          )}
        </h3>

        <div className="flex items-center gap-2 mt-2">
          {workModel && (
            <Badge className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-600 border-0">
              {workModel}
            </Badge>
          )}
          {employmentType && (
            <span className="text-xs text-gray-400 font-medium">{employmentType}</span>
          )}
        </div>

        <Separator className="my-4 bg-gray-100" />

        {/* Completion */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-gray-500">Completion</span>
          <span className="text-xs font-bold text-primary">{completion}%</span>
        </div>
        <Progress value={completion} className="h-1.5" />

        {/* Checklist */}
        <div className="mt-4 space-y-2.5">
          {checklist.map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              {item.done ? (
                <Check className="h-3.5 w-3.5 text-green-500" />
              ) : (
                <Circle className="h-3.5 w-3.5 text-gray-300" />
              )}
              <span className={`text-xs font-medium ${item.done ? 'text-gray-700' : 'text-gray-400'}`}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Status Card */}
      <div className="bg-white rounded-[20px] shadow-sm p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500">Status</span>
          <span className="text-xs font-bold text-gray-900">Draft</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500">Headcount</span>
          <span className="text-xs font-bold text-gray-900">{values.headcount ?? 1}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500">Deadline</span>
          <span className="text-xs font-bold text-gray-900">
            {values.closingDate
              ? formatDate(values.closingDate)
              : '\u2014'}
          </span>
        </div>

        <Separator className="bg-gray-100" />

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <Eye className="h-3 w-3" />
            Preview
          </button>
          <button
            type="button"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <Link2 className="h-3 w-3" />
            Copy Link
          </button>
        </div>
      </div>
    </div>
  );
}
