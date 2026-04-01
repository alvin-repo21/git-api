'use client';

import Link from 'next/link';
import { ArrowLeft, Save, Rocket } from 'lucide-react';
import { Button } from '@payezy/ui';
import type { WizardMode } from './wizard.types';

interface JobWizardHeaderProps {
  mode: WizardMode;
  onSaveDraft: () => void;
  onPublish: () => void;
  isSaving: boolean;
}

export function JobWizardHeader({ mode, onSaveDraft, onPublish, isSaving }: JobWizardHeaderProps) {
  const title = mode === 'create' ? 'Post New Job' : 'Edit Job';

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Link
          href="/recruit/jobs"
          className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <h1 className="text-[22px] font-black text-gray-900">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="md"
          onClick={onSaveDraft}
          disabled={isSaving}
        >
          <Save className="h-3.5 w-3.5" />
          Save Draft
        </Button>

        <Button
          variant="primary"
          size="md"
          onClick={onPublish}
          disabled={isSaving}
        >
          <Rocket className="h-3.5 w-3.5" />
          Publish Job
        </Button>
      </div>
    </div>
  );
}
