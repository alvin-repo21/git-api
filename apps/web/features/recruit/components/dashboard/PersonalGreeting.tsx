"use client";
import { Plus, UserPlus } from 'lucide-react';
import { Button } from '@payezy/ui';

export function PersonalGreeting() {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-[26px] font-extrabold text-gray-900 leading-tight">
          Good afternoon, Alex
        </h1>
        <p className="text-[14px] text-gray-500 mt-1">
          You have 44 items that need your attention.
        </p>
      </div>
      <div className="flex items-center gap-2.5 shrink-0 mt-1">
        <Button className="" variant="black" size="job">
          <Plus size={14} />
          Post Job
        </Button>
        <Button className="" variant="white" size="job">
          <UserPlus size={14} />
          Add Candidate
        </Button>
      </div>
    </div>
  );
}
