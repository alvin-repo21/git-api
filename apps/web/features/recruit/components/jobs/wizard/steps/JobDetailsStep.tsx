'use client';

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
import { SalaryPeriodSchema } from '@payezy/contracts';
import type { JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { useDepartments, useLocations } from '../../../../hooks/useRefData';

interface Props {
  form: UseFormReturn<JobWizardFormData>;
}

const SALARY_PERIOD_OPTIONS = SalaryPeriodSchema.options.map((value) => ({
  value,
  label: { ANNUAL: 'Yearly', MONTHLY: 'Monthly', DAILY: 'Daily', HOURLY: 'Hourly' }[value],
}));

const EMPLOYMENT_TYPES = [
  { value: 'FULL_TIME', label: 'Full Time' },
  { value: 'PART_TIME', label: 'Part Time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'TEMPORARY', label: 'Temporary' },
  { value: 'INTERNSHIP', label: 'Internship' },
] as const;

const EXPERIENCE_LEVELS = [
  { value: 'ENTRY', label: 'Entry-level' },
  { value: 'JUNIOR', label: 'Junior' },
  { value: 'MID_LEVEL', label: 'Mid-Level' },
  { value: 'SENIOR', label: 'Senior' },
  { value: 'LEAD', label: 'Lead' },
  { value: 'EXECUTIVE', label: 'Executive' },
] as const;

const WORK_MODELS = [
  { value: 'ON_SITE', label: 'Onsite', description: 'Office-based', icon: Building2 },
  { value: 'HYBRID', label: 'Hybrid', description: 'Mix of office & home', icon: Wifi },
  { value: 'REMOTE', label: 'Remote', description: 'Fully remote', icon: MapPin },
] as const;

export function JobDetailsStep({ form }: Props) {
  const {
    register,
    control,
    watch,
    formState: { errors },
  } = form;
  const workModel = watch('workModel');
  const { data: departments } = useDepartments();
  const { data: locations } = useLocations();

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-gray-900">Job Details</h2>

      {/* Job Title */}
      <div id="title" className="space-y-1.5">
        <Label className="text-sm font-semibold text-gray-700">
          Job Title <span className="text-red-500">*</span>
        </Label>
        <Input
          {...register('title')}
          placeholder="e.g. Senior Software Engineer"
          className="h-9.5 rounded-xl"
        />
        {errors.title && <p className="text-xs text-red-500 font-medium">{errors.title.message}</p>}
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
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="h-9.5! w-full rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EMPLOYMENT_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.employmentType && (
            <p className="text-xs text-red-500 font-medium">{errors.employmentType.message}</p>
          )}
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
                    onClick={() => field.onChange(wm.value)}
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
                onValueChange={(v) => field.onChange(fromSelectValue(v))}
              >
                <SelectTrigger className="h-9.5! w-full rounded-xl">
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
          {errors.officeLocation && (
            <p className="text-xs text-red-500 font-medium">{errors.officeLocation.message}</p>
          )}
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
            {...register('headcount', { valueAsNumber: true })}
            className="h-9.5! rounded-xl"
          />
        </div>
      </div>

      {/* Salary Min + Max + Type */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div id="salaryMin" className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">Salary Min (£)</Label>
          <Input
            type="number"
            min={0}
            {...register('salaryMin', { valueAsNumber: true })}
            placeholder="e.g. 40000"
            className="h-9.5! rounded-xl"
          />
          {errors.salaryMin && (
            <p className="text-xs text-red-500 font-medium">{errors.salaryMin.message}</p>
          )}
        </div>

        <div id="salaryMax" className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">Salary Max (£)</Label>
          <Input
            type="number"
            min={0}
            {...register('salaryMax', { valueAsNumber: true })}
            placeholder="e.g. 60000"
            className="h-9.5! rounded-xl"
          />
          {errors.salaryMax && (
            <p className="text-xs text-red-500 font-medium">{errors.salaryMax.message}</p>
          )}
        </div>

        <div id="salaryPeriod" className="space-y-1.5">
          <Label className="text-sm font-semibold text-gray-700">Salary Type</Label>
          <Controller
            control={control}
            name="salaryPeriod"
            render={({ field }) => (
              <Select
                value={toSelectValue(field.value)}
                onValueChange={(v) => field.onChange(fromSelectValue(v))}
              >
                <SelectTrigger className="h-9.5! w-full rounded-xl" aria-label="Salary type">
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
                onChange={field.onChange}
                placeholder="Pick a deadline"
                disablePast
                className="h-9.5!"
              />
            )}
          />
          {errors.closingDate && (
            <p className="text-xs text-red-500 font-medium">{errors.closingDate.message}</p>
          )}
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
