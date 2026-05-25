'use client';

import type { ElementType } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import {
  Input,
  Label,
  Switch,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SELECT_NONE,
  toSelectValue,
  fromSelectValue,
  DatePicker,
} from '@payezy/ui';
import { Building2, Wifi, MapPin } from 'lucide-react';
import {
  JobTypeSchema,
  WorkModelSchema,
  ExperienceLevelSchema,
  SalaryPeriodSchema,
} from '@payezy/contracts';
import type { JobType, WorkModel, ExperienceLevel } from '@payezy/contracts';
import type { JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { useDepartments, useLocations } from '../../../../hooks/useRefData';
import { FieldError } from '../FieldError';

interface Props {
  form: UseFormReturn<JobWizardFormData>;
}

const EMPLOYMENT_TYPE_LABELS: Record<JobType, string> = {
  FULL_TIME: 'Full Time',
  PART_TIME: 'Part Time',
  CONTRACT: 'Contract',
  TEMPORARY: 'Temporary',
  INTERNSHIP: 'Internship',
};
const EMPLOYMENT_TYPES = JobTypeSchema.options.map((value) => ({
  value,
  label: EMPLOYMENT_TYPE_LABELS[value],
}));

const EXPERIENCE_LEVEL_LABELS: Record<ExperienceLevel, string> = {
  ENTRY: 'Entry-level',
  JUNIOR: 'Junior',
  MID_LEVEL: 'Mid-Level',
  SENIOR: 'Senior',
  LEAD: 'Lead',
  EXECUTIVE: 'Executive',
};
const EXPERIENCE_LEVELS = ExperienceLevelSchema.options.map((value) => ({
  value,
  label: EXPERIENCE_LEVEL_LABELS[value],
}));

const WORK_MODEL_CONFIG: Record<WorkModel, { label: string; description: string; icon: ElementType }> = {
  ON_SITE: { label: 'Onsite', description: 'Office-based', icon: Building2 },
  HYBRID: { label: 'Hybrid', description: 'Mix of office & home', icon: Wifi },
  REMOTE: { label: 'Remote', description: 'Fully remote', icon: MapPin },
};
const WORK_MODELS = WorkModelSchema.options.map((value) => ({ value, ...WORK_MODEL_CONFIG[value] }));

const SALARY_PERIOD_OPTIONS = SalaryPeriodSchema.options.map((value) => ({
  value,
  label: { ANNUAL: 'Yearly', MONTHLY: 'Monthly', DAILY: 'Daily', HOURLY: 'Hourly' }[value],
}));

export function JobDetailsStep({ form }: Props) {
  const {
    register,
    control,
    watch,
    trigger,
    formState: { errors },
  } = form;
  const workModel = watch('workModel');
  const salaryMin = watch('salaryMin');
  const salaryMax = watch('salaryMax');
  // NaN is returned for empty number inputs (valueAsNumber:true) — !== undefined is true for NaN.
  // Use Number.isFinite so the asterisk only appears when a real value is typed.
  const salaryRequired = Number.isFinite(salaryMin as number) || Number.isFinite(salaryMax as number);
  const { data: departments } = useDepartments();
  const { data: locations } = useLocations();

  /** Re-validate a single field only when it already has an error (avoids premature errors). */
  function revalidateIfInvalid(name: keyof JobWizardFormData) {
    if (form.getFieldState(name).invalid) void trigger(name);
  }

  /** Re-validate all three salary fields together (they share a cross-field superRefine rule). */
  function revalidateSalary() {
    if (
      form.getFieldState('salaryMin').invalid ||
      form.getFieldState('salaryMax').invalid ||
      form.getFieldState('salaryPeriod').invalid
    ) {
      void trigger(['salaryMin', 'salaryMax', 'salaryPeriod']);
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-gray-900">Job Details</h2>

      {/* Job Title */}
      <div id="title" className="space-y-1.5">
        <Label className="text-sm font-semibold text-gray-700">
          Job Title <span className="text-red-500">*</span>
        </Label>
        <Input
          {...register('title', { onChange: () => revalidateIfInvalid('title') })}
          placeholder="e.g. Senior Software Engineer"
          className="h-9.5 rounded-xl"
          aria-invalid={!!errors.title}
        />
        <FieldError error={errors.title} />
      </div>

      {/* Department + Employment Type */}
      <div className="grid grid-cols-2 gap-4">
        <div id="departmentId" className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">Department</Label>
          <Controller
            control={control}
            name="departmentId"
            render={({ field }) => (
              <Select
                value={toSelectValue(field.value)}
                onValueChange={(v) => field.onChange(fromSelectValue(v))}
              >
                <SelectTrigger className="h-9.5! w-full rounded-xl">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SELECT_NONE}>Select department</SelectItem>
                  {departments
                    ?.filter((d) => d.isActive)
                    .map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div id="employmentType" className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">
            Employment Type <span className="text-red-500">*</span>
          </Label>
          <Controller
            control={control}
            name="employmentType"
            render={({ field }) => (
              <Select
                value={toSelectValue(field.value)}
                onValueChange={(v) => { field.onChange(fromSelectValue(v)); void trigger('employmentType'); }}
              >
                <SelectTrigger className="h-11 w-full rounded-xl" aria-invalid={!!errors.employmentType}>
                  <SelectValue placeholder="Select employment type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SELECT_NONE}>Select employment type</SelectItem>
                  {EMPLOYMENT_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError error={errors.employmentType} />
        </div>
      </div>

      {/* Work Model */}
      <div id="workModel" className="space-y-1.5">
        <Label className="text-sm font-semibold text-gray-700">Work Model</Label>
        <Controller
          control={control}
          name="workModel"
          render={({ field }) => (
            <div className="grid grid-cols-3 gap-3">
              {WORK_MODELS.map((wm) => {
                const isSelected = field.value === wm.value;
                const Icon = wm.icon;
                return (
                  <button
                    key={wm.value}
                    type="button"
                    onClick={() => { field.onChange(wm.value); revalidateIfInvalid('officeLocation'); }}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-gray-200 hover:border-gray-300 text-gray-500'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-sm font-semibold">{wm.label}</span>
                    <span className="text-[11px] text-gray-400">{wm.description}</span>
                  </button>
                );
              })}
            </div>
          )}
        />
      </div>

      {/* Office Location + Experience Level */}
      <div className="grid grid-cols-2 gap-4">
        <div id="officeLocation" className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">
            Office Location
            {(workModel === 'ON_SITE' || workModel === 'HYBRID') && (
              <span className="text-red-500"> *</span>
            )}
          </Label>
          <Controller
            control={control}
            name="officeLocation"
            render={({ field }) => (
              <Select
                value={toSelectValue(field.value)}
                onValueChange={(v) => { field.onChange(fromSelectValue(v)); void trigger('officeLocation'); }}
              >
                <SelectTrigger className="h-9.5! w-full rounded-xl" aria-invalid={!!errors.officeLocation}>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SELECT_NONE}>Select location</SelectItem>
                  {locations
                    ?.filter((l) => l.isActive)
                    .map((l) => (
                      <SelectItem key={l.id} value={l.name}>
                        {l.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError error={errors.officeLocation} />
        </div>

        <div id="experienceLevel" className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">Experience Level</Label>
          <Controller
            control={control}
            name="experienceLevel"
            render={({ field }) => (
              <Select
                value={toSelectValue(field.value)}
                onValueChange={(v) => field.onChange(fromSelectValue(v))}
              >
                <SelectTrigger className="h-9.5! w-full rounded-xl">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SELECT_NONE}>Select level</SelectItem>
                  {EXPERIENCE_LEVELS.map((l) => (
                    <SelectItem key={l.value} value={l.value}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      {/* Hiring Manager + Headcount */}
      <div className="grid grid-cols-2 gap-4">
        <div id="hiringManagerId" className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">Hiring Manager</Label>
          <Controller
            control={control}
            name="hiringManagerId"
            render={({ field }) => (
              <Select
                value={toSelectValue(field.value)}
                onValueChange={(v) => field.onChange(fromSelectValue(v))}
              >
                <SelectTrigger className="h-9.5! w-full rounded-xl">
                  <SelectValue placeholder="Select manager" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SELECT_NONE}>Select manager</SelectItem>
                  <SelectItem value="current">Current User (default)</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div id="headcount" className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">Headcount</Label>
          <Input
            type="number"
            min={1}
            {...register('headcount', { valueAsNumber: true, onChange: () => revalidateIfInvalid('headcount') })}
            onKeyDown={(e) => ['e', 'E', '+', '-', '.'].includes(e.key) && e.preventDefault()}
            className="h-9.5! rounded-xl"
            aria-invalid={!!errors.headcount}
          />
          <FieldError error={errors.headcount} />
        </div>
      </div>

      {/* Salary Min + Max + Type */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div id="salaryMin" className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">Salary Min (£)</Label>
          <Input
            type="number"
            min={0}
            {...register('salaryMin', { valueAsNumber: true, onChange: revalidateSalary })}
            placeholder="e.g. 40000"
            className="h-9.5! rounded-xl"
            aria-invalid={!!errors.salaryMin}
          />
          <FieldError error={errors.salaryMin} />
        </div>

        <div id="salaryMax" className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">Salary Max (£)</Label>
          <Input
            type="number"
            min={0}
            {...register('salaryMax', { valueAsNumber: true, onChange: revalidateSalary })}
            placeholder="e.g. 60000"
            className="h-9.5! rounded-xl"
            aria-invalid={!!errors.salaryMax}
          />
          <FieldError error={errors.salaryMax} />
        </div>

        <div id="salaryPeriod" className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">
            Salary Type {salaryRequired && <span className="text-red-500">*</span>}
          </Label>
          <Controller
            control={control}
            name="salaryPeriod"
            render={({ field }) => (
              <Select
                value={toSelectValue(field.value)}
                onValueChange={(v) => {
                  field.onChange(fromSelectValue(v));
                  void trigger(['salaryMin', 'salaryMax', 'salaryPeriod']);
                }}
              >
                <SelectTrigger className="h-9.5! w-full rounded-xl" aria-label="Salary type" aria-invalid={!!errors.salaryPeriod}>
                  <SelectValue placeholder="Select salary type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SELECT_NONE}>Select salary type</SelectItem>
                  {SALARY_PERIOD_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError error={errors.salaryPeriod} />
        </div>
      </div>

      {/* Application Deadline + Confidential */}
      <div className="grid grid-cols-2 gap-4 items-end">
        <div id="closingDate" className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">Application Deadline</Label>
          <Controller
            control={control}
            name="closingDate"
            render={({ field }) => (
              <DatePicker
                value={field.value}
                onChange={(v) => { field.onChange(v); revalidateIfInvalid('closingDate'); }}
                placeholder="Pick a deadline"
                disablePast
                className="h-9.5!"
              />
            )}
          />
          <FieldError error={errors.closingDate} />
        </div>

        <div className="flex items-center gap-3 h-11">
          <Controller
            control={control}
            name="isConfidential"
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
          <Label className="text-sm font-medium text-gray-600">Confidential posting</Label>
        </div>
      </div>
    </div>
  );
}
