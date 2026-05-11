/**
 * PE-261 — DynamicConfigForm.
 *
 * Renders a react-hook-form form by walking the provider's Zod schema from
 * `@payezy/contracts/integrations`. Each supported Zod type maps to a UI
 * primitive:
 *
 *   ZodString                  → <Input> if max ≤ 200, else <Textarea>
 *   ZodString (enum)           → <Select>
 *   ZodEnum                    → <Select>
 *   ZodArray<ZodString>        → comma-separated chips input
 *   ZodBoolean                 → <Switch>
 *   ZodNumber                  → <Input type="number">
 *   ZodOptional<X>             → unwrap, render inner with "Optional" hint
 *
 * Unsupported shapes fall back to a `<Textarea>` containing the JSON value,
 * which is parsed on submit. The only enabled provider's schema in v1
 * (LinkedIn — 3 fields, all supported) renders fully. Future provider
 * schemas land alongside their integration stories.
 */

'use client';

import { useCallback, type ReactElement } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
} from '@payezy/ui';
import { z, type ZodTypeAny } from 'zod';

export interface DynamicConfigFormProps {
  /** Provider's Zod config schema (from @payezy/contracts INTEGRATION_CONFIG_SCHEMAS). */
  schema: ZodTypeAny;
  /** Existing config from the backend (or {} for a fresh form). */
  initialConfig: unknown;
  /** Submit handler — receives the parsed, validated config. */
  onSubmit: (config: unknown) => void;
  /** Save button shows a spinner / disables when true. */
  busy?: boolean;
  /** Form's `id` so the drawer footer's Save button can submit it. */
  formId?: string;
}

export default function DynamicConfigForm({
  schema,
  initialConfig,
  onSubmit,
  busy = false,
  formId = 'dynamic-config-form',
}: DynamicConfigFormProps) {
  const fields = describeSchema(schema);

  const defaults: Record<string, unknown> = {}
  const initObj = (initialConfig && typeof initialConfig === 'object' ? initialConfig : {}) as Record<
    string,
    unknown
  >;
  for (const f of fields) {
    defaults[f.name] = initObj[f.name] ?? defaultValueForField(f);
  }

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(schema as never),
    defaultValues: defaults,
    mode: 'onBlur',
  });

  const submit = useCallback(
    (data: unknown) => {
      onSubmit(data);
    },
    [onSubmit],
  );

  if (fields.length === 0) {
    return (
      <p className="text-[13px] text-slate-500">
        This provider has no configurable options.
      </p>
    );
  }

  return (
    <form
      id={formId}
      onSubmit={handleSubmit(submit)}
      className="flex flex-col gap-4"
      data-busy={busy ? 'true' : 'false'}
      data-dirty={isDirty ? 'true' : 'false'}
    >
      {fields.map((field) => (
        <div key={field.name} className="flex flex-col gap-1.5">
          <Label htmlFor={field.name} className="text-[12px] font-semibold text-slate-700">
            {humanise(field.name)}
            {field.optional && <span className="ml-1 text-slate-400 font-normal">(optional)</span>}
          </Label>
          {renderControl(field, register, control, defaults[field.name])}
          {errors[field.name] && (
            <p className="text-[11px] text-rose-600">
              {String((errors as Record<string, { message?: string }>)[field.name]?.message ?? 'Invalid')}
            </p>
          )}
        </div>
      ))}
    </form>
  );
}

// ── schema introspection ─────────────────────────────────────────────────────

type FieldKind =
  | { kind: 'string'; multiline: boolean }
  | { kind: 'enum'; options: string[] }
  | { kind: 'array-of-string' }
  | { kind: 'boolean' }
  | { kind: 'number' }
  | { kind: 'fallback' };

interface Field {
  name: string;
  optional: boolean;
  type: FieldKind;
}

function describeSchema(schema: ZodTypeAny): Field[] {
  // Only ZodObject schemas are introspectable. v1 contracts use ZodObject for
  // every provider; non-object schemas fall back to a single JSON Textarea via
  // the caller's empty-field branch.
  if (!(schema instanceof z.ZodObject)) return []
  const shape = schema.shape as Record<string, ZodTypeAny>;
  return Object.entries(shape).map(([name, inner]) => {
    const optional = inner instanceof z.ZodOptional;
    const core = optional ? (inner as z.ZodOptional<ZodTypeAny>).unwrap() : inner;
    return { name, optional, type: describeField(core) };
  });
}

function describeField(node: ZodTypeAny): FieldKind {
  if (node instanceof z.ZodEnum) {
    return { kind: 'enum', options: [...node.options] };
  }
  if (node instanceof z.ZodString) {
    // Multiline if max length isn't tight (no max counts as "long enough to
    // need a textarea" — descriptive copy fits this). Zod's check union
    // includes string-valued kinds (`includes`, `startsWith`) so we type the
    // find callback as `unknown` and narrow inline.
    const checks: ReadonlyArray<{ kind: string }> | undefined = node._def.checks;
    const maxCheck = checks?.find((c) => c.kind === 'max') as
      | { kind: 'max'; value: number }
      | undefined;
    const maxLen = maxCheck?.value;
    return { kind: 'string', multiline: maxLen === undefined ? true : maxLen > 200 };
  }
  if (node instanceof z.ZodArray && node.element instanceof z.ZodString) {
    return { kind: 'array-of-string' };
  }
  if (node instanceof z.ZodBoolean) return { kind: 'boolean' };
  if (node instanceof z.ZodNumber) return { kind: 'number' };
  return { kind: 'fallback' };
}

function defaultValueForField(field: Field): unknown {
  switch (field.type.kind) {
    case 'string':
    case 'enum':
      return '';
    case 'array-of-string':
      return [];
    case 'boolean':
      return false;
    case 'number':
      return 0;
    case 'fallback':
    default:
      return '';
  }
}

// ── controls ────────────────────────────────────────────────────────────────

type RegisterFn = ReturnType<typeof useForm>['register'];
type ControlObj = ReturnType<typeof useForm>['control'];

function renderControl(
  field: Field,
  register: RegisterFn,
  control: ControlObj,
  defaultValue: unknown,
): ReactElement {
  const id = field.name;
  switch (field.type.kind) {
    case 'string': {
      if (field.type.multiline) {
        return (
          <Textarea
            id={id}
            {...register(field.name)}
            rows={5}
            className="text-[13px]"
          />
        );
      }
      return <Input id={id} {...register(field.name)} className="text-[13px]" />;
    }
    case 'enum': {
      return (
        <Controller
          name={field.name}
          control={control}
          render={({ field: f }) => (
            <Select onValueChange={f.onChange} value={(f.value as string) ?? ''}>
              <SelectTrigger id={id} className="text-[13px]">
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                {(field.type as { kind: 'enum'; options: string[] }).options.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {humanise(opt)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      );
    }
    case 'array-of-string': {
      return (
        <Controller
          name={field.name}
          control={control}
          render={({ field: f }) => (
            <Input
              id={id}
              value={Array.isArray(f.value) ? (f.value as string[]).join(', ') : ''}
              onChange={(e) => {
                const next = e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                f.onChange(next);
              }}
              placeholder="Hiring, Jobs, Remote"
              className="text-[13px]"
            />
          )}
        />
      );
    }
    case 'boolean': {
      return (
        <Controller
          name={field.name}
          control={control}
          render={({ field: f }) => (
            <Switch checked={!!f.value} onCheckedChange={f.onChange} />
          )}
        />
      );
    }
    case 'number': {
      return (
        <Input id={id} type="number" {...register(field.name, { valueAsNumber: true })} className="text-[13px]" />
      );
    }
    case 'fallback':
    default: {
      // Fallback: edit raw JSON. Caller validates via the schema's Zod parse
      // on submit; on parse failure RHF surfaces the field error.
      return (
        <Textarea
          id={id}
          defaultValue={typeof defaultValue === 'string' ? defaultValue : JSON.stringify(defaultValue)}
          {...register(field.name, {
            setValueAs: (v: string) => {
              try {
                return JSON.parse(v);
              } catch {
                return v;
              }
            },
          })}
          rows={4}
          className="text-[13px] font-mono"
        />
      );
    }
  }
}

// ── label humaniser ─────────────────────────────────────────────────────────

function humanise(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}
