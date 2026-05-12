'use client';

import { DollarSign, FileText } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Card, CardContent, Separator, Progress } from '@payezy/ui';
import type { OfferLetterResponse } from '@payezy/contracts';
import type { ApplicantDetailResponse } from '../../../api/applicants';
import type { JobPosting } from '../../../types';
import { formatSalaryWithPeriod } from '../offerUtils';

export interface OfferDetailBodyProps {
  offer: OfferLetterResponse;
  applicant: ApplicantDetailResponse | undefined;
  job: JobPosting | undefined;
}

function TermRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[160px_1fr] py-2.5">
      <span className="text-[13px] text-gray-400">{label}</span>
      <span className="text-[13px] font-semibold text-gray-800">{value}</span>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-bold tracking-wider uppercase text-gray-400 pt-1 pb-0.5">
      {children}
    </p>
  );
}

const WORK_MODEL_LABEL: Record<string, string> = {
  REMOTE: 'Remote',
  HYBRID: 'Hybrid',
  ON_SITE: 'On-site',
};

const EMPLOYMENT_TYPE_LABEL: Record<string, string> = {
  PERMANENT: 'Permanent',
  FIXED_TERM: 'Fixed Term',
  CONTRACT: 'Contract',
};

const OFFER_TYPE_LABEL: Record<string, string> = {
  FULL_TIME: 'Full Time',
  PART_TIME: 'Part Time',
};

function formatPct(pct: string | null | undefined): string {
  if (!pct) return '—';
  return `${parseFloat(pct)}%`;
}

export function OfferDetailBody({ offer, job }: OfferDetailBodyProps) {
  const salary = parseFloat(offer.salary);
  const bonus = offer.bonusAmount ? parseFloat(offer.bonusAmount) : 0;
  const totalPackage = salary + bonus;

  const bandMin = job?.salaryMin;
  const bandMax = job?.salaryMax;
  const bandPct =
    bandMin != null && bandMax != null && bandMax > bandMin
      ? Math.max(0, Math.min(100, ((salary - bandMin) / (bandMax - bandMin)) * 100))
      : 0;

  const currency = offer.currency;
  const period = offer.salaryPeriod?.toLowerCase() ?? undefined;
  const baseSalaryLabel = formatSalaryWithPeriod(offer.salary, currency, period);
  const totalPackageLabel = formatSalaryWithPeriod(String(totalPackage), currency, period);
  const bonusLabel = offer.bonusAmount
    ? formatSalaryWithPeriod(offer.bonusAmount, currency, period)
    : null;

  const formatGbp = (n: number) =>
    `£${n.toLocaleString('en-GB')}`;

  return (
    <div className="space-y-5">
      {/* Compensation Package */}
      <Card className="gap-0 py-0 shadow-none" style={{ border: '1px solid #E5E7EB' }}>
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: '#DCFCE7' }}
            >
              <DollarSign size={15} style={{ color: '#16A34A' }} />
            </div>
            <span className="text-[11px] font-bold tracking-wider uppercase text-gray-500">
              Compensation Package
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl p-4" style={{ background: '#FAFAFA' }}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                Base Salary
              </p>
              <p className="text-[22px] font-bold text-gray-900">{baseSalaryLabel}</p>
            </div>
            <div className="rounded-xl p-4" style={{ background: '#FAFAFA' }}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                Total Package
              </p>
              <p className="text-[22px] font-bold text-gray-900">{totalPackageLabel}</p>
            </div>
          </div>

          {bonusLabel && (
            <div className="rounded-xl p-4" style={{ background: '#FFFBEB' }}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-500 mb-1">
                Bonus
              </p>
              <p className="text-[18px] font-bold text-gray-900">{bonusLabel}</p>
              {offer.bonusDescription && (
                <p className="text-[12px] text-gray-500 mt-1">{offer.bonusDescription}</p>
              )}
            </div>
          )}

          {bandMin != null && bandMax != null && (
            <>
              <Separator />
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  VS Job Salary Band
                </p>
                <p className="text-[12px] text-gray-500">
                  Range: {formatGbp(bandMin)} — {formatGbp(bandMax)}
                </p>
                <Progress value={bandPct} className="h-2 bg-gray-100" />
                <div className="flex items-center justify-between text-[11px] text-gray-400">
                  <span>{formatGbp(bandMin)}</span>
                  <span>{Math.round(bandPct)}% of band</span>
                  <span>{formatGbp(bandMax)}</span>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Employment Terms */}
      <Card className="gap-0 py-0 shadow-none" style={{ border: '1px solid #E5E7EB' }}>
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: '#EFF6FF' }}
            >
              <FileText size={15} style={{ color: '#3B82F6' }} />
            </div>
            <span className="text-[11px] font-bold tracking-wider uppercase text-gray-500">
              Employment Terms
            </span>
          </div>

          <div className="divide-y divide-gray-50">
            {offer.workModel && (
              <TermRow label="Work Model" value={WORK_MODEL_LABEL[offer.workModel] ?? offer.workModel} />
            )}
            {offer.hoursPerWeek && (
              <TermRow label="Hours per Week" value={`${offer.hoursPerWeek} hours`} />
            )}
            {offer.employmentType && (
              <TermRow
                label="Employment Type"
                value={EMPLOYMENT_TYPE_LABEL[offer.employmentType] ?? offer.employmentType}
              />
            )}
            {offer.offerType && (
              <TermRow
                label="Offer Type"
                value={OFFER_TYPE_LABEL[offer.offerType] ?? offer.offerType}
              />
            )}
            <TermRow
              label="Start Date"
              value={format(parseISO(offer.startDate), 'd MMM yyyy')}
            />
          </div>

          <Separator />
          <SectionLabel>Probation &amp; Notice</SectionLabel>
          <div className="divide-y divide-gray-50">
            {offer.probationMonths != null && (
              <TermRow label="Probation Period" value={`${offer.probationMonths} months`} />
            )}
            {offer.noticeEmployer && (
              <TermRow label="Notice (Employer)" value={offer.noticeEmployer} />
            )}
            {offer.noticeEmployee && (
              <TermRow label="Notice (Employee)" value={offer.noticeEmployee} />
            )}
          </div>

          <Separator />
          <SectionLabel>Leave &amp; Pension</SectionLabel>
          <div className="divide-y divide-gray-50">
            {offer.annualLeaveDays != null && (
              <TermRow
                label="Annual Leave"
                value={`${offer.annualLeaveDays} days (incl. bank holidays)`}
              />
            )}
            {offer.employerPensionPct && (
              <TermRow label="Pension (Employer)" value={formatPct(offer.employerPensionPct)} />
            )}
            {offer.employeePensionPct && (
              <TermRow label="Pension (Employee)" value={formatPct(offer.employeePensionPct)} />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
