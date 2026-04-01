'use client';

import type { UseFormReturn } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { Label, Switch, Textarea } from '@payezy/ui';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import type { JobWizardFormData } from '../../../../schemas/job-wizard.schema';

interface Props {
  form: UseFormReturn<JobWizardFormData>;
}

const TOGGLES = [
  {
    name: 'requireCoverLetter' as const,
    label: 'Require Cover Letter',
    description: 'Applicants must submit a cover letter with their application',
  },
  {
    name: 'rightToWorkCheck' as const,
    label: 'Right to Work Check',
    description: 'Ask applicants to confirm they have the right to work in this country',
  },
  {
    name: 'remoteEligible' as const,
    label: 'Remote Eligible',
    description: 'Mark this role as available to remote workers',
  },
] as const;

export function ApplicationSettingsStep({ form }: Props) {
  const { control, watch } = form;
  const rightToWork = watch('rightToWorkCheck');
  const gdprConsent = watch('gdprConsent');

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-gray-900">Application Settings</h2>

      {/* Toggle settings */}
      <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-100">
        {TOGGLES.map((toggle) => (
          <div key={toggle.name} className="flex items-center justify-between px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-gray-800">{toggle.label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{toggle.description}</p>
            </div>
            <Controller
              control={control}
              name={toggle.name}
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>
        ))}
      </div>

      {/* Right to Work Notice */}
      {rightToWork && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-700">Right to Work Notice</p>
              <p className="text-xs text-amber-600 mt-1 leading-relaxed">
                In accordance with the Immigration, Asylum and Nationality Act 2006, all successful
                candidates will be required to provide evidence of their right to work in the United
                Kingdom before commencing employment.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* GDPR Consent Toggle */}
      <div className="rounded-xl border border-gray-100 bg-white px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-gray-800">
                GDPR Consent on Application Form
                <span className="ml-2 text-[11px] font-medium text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
                  Required
                </span>
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                Applicants must confirm consent for their personal data to be processed in line
                with UK GDPR before submitting their application.
              </p>
            </div>
          </div>
          <Controller
            control={control}
            name="gdprConsent"
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </div>
        {!gdprConsent && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
            <p className="text-xs text-amber-600">
              GDPR consent must be enabled when collecting personal data from applicants.
            </p>
          </div>
        )}
      </div>

      {/* Equal Opportunity Statement */}
      <div className="space-y-1.5">
        <Label className="text-sm font-semibold text-gray-700">Equal Opportunity Statement</Label>
        <Controller
          control={control}
          name="equalOpportunityStatement"
          render={({ field }) => (
            <Textarea
              value={field.value ?? ''}
              onChange={field.onChange}
              placeholder="We are an equal opportunity employer..."
              className="rounded-xl min-h-[100px]"
            />
          )}
        />
      </div>
    </div>
  );
}
