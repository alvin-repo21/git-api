'use client';

import { useFieldArray, Controller } from 'react-hook-form';
import type { UseFormReturn } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Input, Label, Switch, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@payezy/ui';
import type { JobWizardFormData } from '../../../../schemas/job-wizard.schema';

interface Props {
  form: UseFormReturn<JobWizardFormData>;
}

const QUESTION_TYPES = [
  { value: 'TEXT', label: 'Text Response' },
  { value: 'YES_NO', label: 'Yes / No' },
  { value: 'MULTIPLE_CHOICE', label: 'Multiple Choice' },
] as const;

export function ScreeningQuestionsStep({ form }: Props) {
  const {
    control,
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const { fields, append, remove } = useFieldArray({ control, name: 'screeningQuestions' });

  function addQuestion() {
    append({
      id: crypto.randomUUID(),
      question: '',
      type: 'TEXT',
      required: false,
      options: [],
    });
  }

  function addOption(qIdx: number) {
    const current = watch(`screeningQuestions.${qIdx}.options`) ?? [];
    setValue(`screeningQuestions.${qIdx}.options`, [...current, '']);
  }

  function removeOption(qIdx: number, optIdx: number) {
    const current = watch(`screeningQuestions.${qIdx}.options`) ?? [];
    setValue(
      `screeningQuestions.${qIdx}.options`,
      current.filter((_, i) => i !== optIdx),
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Screening Questions</h2>
        <p className="text-sm text-gray-500 mt-1">
          Questions candidates must answer when applying. Keep them focused and relevant.
        </p>
      </div>

      {fields.length === 0 ? (
        <div className="rounded-xl bg-gray-50 border border-dashed border-gray-200 p-8 text-center">
          <p className="text-sm text-gray-400">No screening questions yet.</p>
          <p className="text-xs text-gray-400 mt-1">Add questions to filter candidates early in the process.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {fields.map((field, qIdx) => {
            const qType = watch(`screeningQuestions.${qIdx}.type`);
            const options = watch(`screeningQuestions.${qIdx}.options`) ?? [];

            return (
              <div key={field.id} className="rounded-xl border border-gray-100 bg-white p-5 space-y-4">
                <div className="flex items-start gap-3">
                  {/* Question number */}
                  <span className="mt-2.5 text-xs font-bold text-gray-400 w-5 shrink-0">Q{qIdx + 1}</span>

                  <div className="flex-1 space-y-3">
                    {/* Question text */}
                    <div className="space-y-1">
                      <Input
                        {...register(`screeningQuestions.${qIdx}.question`)}
                        placeholder="Enter your question…"
                        className="h-10 rounded-lg"
                      />
                      {errors.screeningQuestions?.[qIdx]?.question && (
                        <p className="text-xs text-red-500">
                          {errors.screeningQuestions[qIdx]?.question?.message}
                        </p>
                      )}
                    </div>

                    {/* Type + Required */}
                    <div className="flex items-center gap-4 flex-wrap">
                      <Controller
                        control={control}
                        name={`screeningQuestions.${qIdx}.type`}
                        render={({ field: f }) => (
                          <Select value={f.value} onValueChange={f.onChange}>
                            <SelectTrigger className="h-9 w-44 rounded-lg text-sm">
                              <SelectValue placeholder="Answer type" />
                            </SelectTrigger>
                            <SelectContent>
                              {QUESTION_TYPES.map((t) => (
                                <SelectItem key={t.value} value={t.value}>
                                  {t.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      <div className="flex items-center gap-2">
                        <Controller
                          control={control}
                          name={`screeningQuestions.${qIdx}.required`}
                          render={({ field: f }) => (
                            <Switch checked={f.value} onCheckedChange={f.onChange} />
                          )}
                        />
                        <Label className="text-xs text-gray-600 cursor-pointer">Required</Label>
                      </div>
                    </div>

                    {/* Options for MULTIPLE_CHOICE */}
                    {qType === 'MULTIPLE_CHOICE' && (
                      <div className="space-y-2 pt-1">
                        <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          Answer Options
                        </Label>
                        {options.map((_, optIdx) => (
                          <div key={optIdx} className="flex items-center gap-2">
                            <Input
                              {...register(`screeningQuestions.${qIdx}.options.${optIdx}`)}
                              placeholder={`Option ${optIdx + 1}`}
                              className="h-9 rounded-lg text-sm"
                            />
                            <button
                              type="button"
                              onClick={() => removeOption(qIdx, optIdx)}
                              className="text-gray-300 hover:text-red-500 transition-colors shrink-0"
                              aria-label="Remove option"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addOption(qIdx)}
                          className="text-xs text-primary hover:underline flex items-center gap-1 mt-1"
                        >
                          <Plus className="h-3 w-3" />
                          Add Option
                        </button>
                        {options.length < 2 && (
                          <p className="text-xs text-amber-600">Add at least 2 options.</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Remove question */}
                  <button
                    type="button"
                    onClick={() => remove(qIdx)}
                    className="mt-2 text-gray-300 hover:text-red-500 transition-colors shrink-0"
                    aria-label="Remove question"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
        <Plus className="h-3.5 w-3.5" />
        Add Screening Question
      </Button>
    </div>
  );
}
