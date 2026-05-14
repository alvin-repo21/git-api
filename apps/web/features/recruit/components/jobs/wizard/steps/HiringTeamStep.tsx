'use client';

import { useFieldArray, Controller, useWatch } from 'react-hook-form';
import type { UseFormReturn } from 'react-hook-form';
import { Plus, Trash2, UserCircle2 } from 'lucide-react';
import {
  Button,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@payezy/ui';
import type { JobWizardFormData } from '../../../../schemas/job-wizard.schema';
import { useRefTeamMembers } from '../../../../hooks/useRefData';
import { HiringTeamRoleSchema } from '@payezy/contracts';
import { FieldError } from '../FieldError';

interface Props {
  form: UseFormReturn<JobWizardFormData>;
}

const ROLE_LABELS: Record<string, string> = {
  HIRING_MANAGER: 'Hiring Manager',
  RECRUITER: 'Recruiter',
  INTERVIEWER: 'Interviewer',
  OBSERVER: 'Observer',
};

const ROLES = HiringTeamRoleSchema.options.map((value) => ({
  value,
  label: ROLE_LABELS[value] ?? value,
}));

const ROLE_COLOURS: Record<string, string> = {
  HIRING_MANAGER: 'bg-violet-50 text-violet-700 border-violet-200',
  RECRUITER: 'bg-blue-50 text-blue-700 border-blue-200',
  INTERVIEWER: 'bg-amber-50 text-amber-700 border-amber-200',
  OBSERVER: 'bg-gray-50 text-gray-600 border-gray-200',
};

function RoleBadge({ role }: { role: string }) {
  const label = ROLES.find((r) => r.value === role)?.label ?? role;
  const colour = ROLE_COLOURS[role] ?? 'bg-gray-50 text-gray-600 border-gray-200';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${colour}`}>
      {label}
    </span>
  );
}

export function HiringTeamStep({ form }: Props) {
  const { control, trigger, formState: { errors } } = form;

  const { fields, append, remove } = useFieldArray({ control, name: 'hiringTeam' });
  const members = useWatch({ control, name: 'hiringTeam' }) ?? [];

  const { data: teamMembers = [], isLoading: loadingMembers } = useRefTeamMembers();

  function addMember() {
    append({ userId: '', role: 'INTERVIEWER' });
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Hiring Team</h2>
        <p className="text-sm text-gray-500 mt-1">
          Add colleagues who will be involved in reviewing and interviewing candidates.
        </p>
      </div>

      {fields.length === 0 ? (
        <div className="rounded-xl bg-gray-50 border border-dashed border-gray-200 p-8 text-center">
          <UserCircle2 className="h-8 w-8 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-400">No team members added yet.</p>
          <p className="text-xs text-gray-400 mt-1">
            The hiring manager set in Job Details is already included.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Header */}
          <div className="grid grid-cols-[1fr_160px_36px] gap-3 px-1">
            <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Team Member</Label>
            <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Role</Label>
            <span />
          </div>

          {fields.map((field, idx) => (
            <div key={field.id} className="grid grid-cols-[1fr_160px_36px] gap-3 items-start">
              {/* Team member dropdown */}
              <div className="space-y-1">
                <Controller
                  control={control}
                  name={`hiringTeam.${idx}.userId`}
                  render={({ field: f }) => (
                    <Select value={f.value} onValueChange={(v) => { f.onChange(v); void trigger(`hiringTeam.${idx}.userId` as const); }} disabled={loadingMembers}>
                      <SelectTrigger className="h-10 rounded-lg text-sm" aria-invalid={!!errors.hiringTeam?.[idx]?.userId}>
                        <SelectValue placeholder={loadingMembers ? 'Loading…' : 'Select team member'} />
                      </SelectTrigger>
                      <SelectContent>
                        {teamMembers.map((m) => (
                          <SelectItem key={m.id} value={m.id}>
                            {m.fullName ?? m.email}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError error={errors.hiringTeam?.[idx]?.userId} />
              </div>

              {/* Role */}
              <Controller
                control={control}
                name={`hiringTeam.${idx}.role`}
                render={({ field: f }) => (
                  <Select value={f.value} onValueChange={f.onChange}>
                    <SelectTrigger className="h-10 rounded-lg text-sm">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />

              {/* Remove */}
              <button
                type="button"
                onClick={() => remove(idx)}
                className="h-10 flex items-center justify-center text-gray-300 hover:text-red-500 transition-colors"
                aria-label="Remove member"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          {/* Summary badges */}
          {members.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
              {members.map((m, i) => m.role && (
                <RoleBadge key={i} role={m.role} />
              ))}
            </div>
          )}
        </div>
      )}

      <Button type="button" variant="outline" size="sm" onClick={addMember}>
        <Plus className="h-3.5 w-3.5" />
        Add Team Member
      </Button>
    </div>
  );
}
