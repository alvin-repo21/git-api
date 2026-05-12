import {
  Briefcase,
  FileText,
  ClipboardList,
  Users,
  Settings,
  Globe,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { JobWizardFormData } from '../../../schemas/job-wizard.schema';

export interface WizardStepConfig {
  id: string;
  label: string;
  icon: LucideIcon;
  fields: (keyof JobWizardFormData)[];
}

export type WizardMode = 'create' | 'edit';

export const WIZARD_STEPS: readonly WizardStepConfig[] = [
  {
    id: 'details',
    label: 'Job Details',
    icon: Briefcase,
    fields: ['title', 'departmentId', 'employmentType', 'workModel', 'officeLocation', 'experienceLevel', 'hiringManagerId', 'headcount', 'salaryMin', 'salaryMax', 'salaryPeriod', 'closingDate', 'isConfidential'],
  },
  {
    id: 'description',
    label: 'Description',
    icon: FileText,
    fields: ['description', 'requirements', 'benefits'],
  },
  {
    id: 'settings',
    label: 'Application Settings',
    icon: Settings,
    fields: ['requireCoverLetter', 'rightToWorkCheck', 'remoteEligible', 'equalOpportunityStatement', 'gdprConsent'],
  },
  {
    id: 'screening',
    label: 'Screening Questions',
    icon: ClipboardList,
    fields: ['screeningQuestions'],
  },
  {
    id: 'team',
    label: 'Hiring Team',
    icon: Users,
    fields: ['hiringTeam'],
  },
  {
    id: 'publish',
    label: 'Publishing',
    icon: Globe,
    fields: ['publishToCareersPage', 'jobBoards', 'internalNotes'],
  },
] as const;
