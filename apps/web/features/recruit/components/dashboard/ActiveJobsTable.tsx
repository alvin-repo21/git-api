'use client';
import { Briefcase, Plus, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@payezy/ui';

const DEPT_COLORS = {
  Engineering: 'linear-gradient(135deg, #1D4ED8, #3B82F6)',
  Finance: 'linear-gradient(135deg, #22C55E, #16A34A)',
  'Human Resources': 'linear-gradient(135deg, #3B82F6, #0EA5E9)',
  Design: 'linear-gradient(135deg, #F59E0B, #F97316)',
  Marketing: 'linear-gradient(135deg, #EC4899, #F43F5E)',
  Sales: 'linear-gradient(135deg, #14B8A6, #0EA5E9)',
  Operations: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
};

const STATUS_STYLES = {
  OPEN:     { bg: '#F0FDF4', color: '#15803D', dot: '#22C55E',  label: 'Active'   },
  DRAFT:    { bg: '#F8FAFC', color: '#64748B', dot: '#94A3B8',  label: 'Draft'    },
  PAUSED:   { bg: '#FFFBEB', color: '#B45309', dot: '#F59E0B',  label: 'Paused'   },
  CLOSED:   { bg: '#FEF2F2', color: '#DC2626', dot: '#EF4444',  label: 'Closed'   },
  ARCHIVED: { bg: '#F3F4F6', color: '#6B7280', dot: '#9CA3AF',  label: 'Archived' },
};

const TYPE_STYLES = {
  FULL_TIME: { bg: '#EFF6FF', color: '#1D4ED8', label: 'Full-time' },
  PART_TIME: { bg: '#F0FDF4', color: '#15803D', label: 'Part-time' },
  CONTRACT: { bg: '#FDF4FF', color: '#7C3AED', label: 'Contract' },
  TEMPORARY: { bg: '#FFFBEB', color: '#B45309', label: 'Temporary' },
  INTERNSHIP: { bg: '#F0F9FF', color: '#0369A1', label: 'Internship' },
};

function timeAgo(dateStr: string) {
  if (!dateStr) return '—';
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  employment_type: string;
  status: string;
  applicant_count?: number;
  new_count?: number;
  posted_at?: string;
}

export default function ActiveJobsTable({ jobs = [], loading }: { jobs?: Job[]; loading: boolean }) {
  const router = useRouter();

  return (
    <div
      className="rounded-modal overflow-hidden"
      style={{ background: 'white', border: '1.5px solid #F1F5F9' }}
    >
      <div
        className="flex items-center gap-3 px-5 py-4"
        style={{ borderBottom: '1px solid #F1F5F9' }}
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)' }}
        >
          <Briefcase size={15} style={{ color: '#1D4ED8' }} />
        </div>
        <span className="text-[14px] font-black text-gray-800 flex-1">Active Jobs</span>
        <Button
          variant="outline"
          onClick={() => router.push('/recruit/jobs')}
          className="flex items-center gap-1 text-[12px] font-semibold transition-colors rounded-full h-8"
        >
          <Plus size={12} /> New Job
        </Button>
      </div>

      {loading ? (
        <div className="divide-y" style={{ borderColor: 'rgba(0,0,0,0.04)' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-4 animate-pulse">
              <div className="w-11 h-11 rounded-xl bg-gray-200 shrink-0" />
              <div className="flex-1">
                <div className="h-4 w-40 bg-gray-200 rounded mb-1" />
                <div className="h-3 w-28 bg-gray-200 rounded" />
              </div>
              <div className="h-6 w-16 bg-gray-200 rounded-full" />
              <div className="h-4 w-20 bg-gray-200 rounded" />
              <div className="h-6 w-14 bg-gray-200 rounded-full" />
            </div>
          ))}
        </div>
      ) : (
        <div>
          <div className="divide-y" style={{ borderColor: 'rgba(0,0,0,0.04)' }}>
            {jobs.map((job) => {
              const gradient = DEPT_COLORS[job.department as keyof typeof DEPT_COLORS] || DEPT_COLORS.Engineering;
              const letter = (job.department ?? 'J').charAt(0).toUpperCase();
              const progress = Math.min(((job.applicant_count ?? 0) / 20) * 100, 100);
              const newCount = job.new_count || 0;
              const statusStyle = STATUS_STYLES[job.status as keyof typeof STATUS_STYLES] ?? STATUS_STYLES.OPEN;
              const typeStyle = TYPE_STYLES[job.employment_type as keyof typeof TYPE_STYLES] ?? TYPE_STYLES.FULL_TIME;

              return (
                <div
                  key={job.id}
                  className="flex items-center gap-4 px-6 py-4 cursor-pointer relative overflow-hidden"
                  style={{ transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)' }}
                  onClick={() => router.push('/recruit/jobs')}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      'linear-gradient(90deg, rgba(29,78,216,0.04), transparent)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-white text-base font-bold shrink-0"
                    style={{ background: gradient, boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}
                  >
                    {letter}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-[14px] font-bold text-gray-900 truncate">{job.title}</p>
                      {newCount > 0 && (
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                          <span className="text-[11px] font-bold text-green-600">
                            {newCount} new
                          </span>
                        </div>
                      )}
                    </div>
                    <p className="text-[12px] text-gray-500 truncate">
                      {job.department} · {job.location}
                    </p>
                  </div>

                  <span
                    className="hidden sm:inline-flex text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0"
                    style={{ background: typeStyle.bg, color: typeStyle.color }}
                  >
                    {typeStyle.label}
                  </span>

                  <div className="hidden md:flex flex-col gap-1 w-24 shrink-0">
                    <span className="text-[12px] font-semibold text-gray-700">
                      {job.applicant_count ?? 0}
                    </span>
                    <div className="h-1.5 rounded-full overflow-hidden bg-gray-100">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${progress}%`, background: gradient }}
                      />
                    </div>
                  </div>

                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0"
                    style={{ background: statusStyle.bg, color: statusStyle.color }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: statusStyle.dot }} />
                    {statusStyle.label}
                  </span>

                  <div className="text-[12px] text-gray-400 font-medium shrink-0 hidden lg:block">
                    {job.posted_at ? timeAgo(job.posted_at) : '—'}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="px-6 py-3.5 flex items-center justify-between"
            style={{ borderTop: '1px solid rgba(0,0,0,0.04)' }}
          >
            <span className="text-[12px] text-gray-400">Showing {jobs.length} active roles</span>
            <button
              onClick={() => router.push('/recruit/jobs')}
              className="flex items-center gap-1.5 text-[13px] font-semibold text-blue-600 hover:text-blue-700 transition-colors"
            >
              View All Jobs <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
