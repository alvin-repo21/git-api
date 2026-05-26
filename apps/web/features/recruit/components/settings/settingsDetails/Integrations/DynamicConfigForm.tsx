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
 *   ZodDefault<X>              → unwrap, render inner; the `.default(...)`
 *                                value seeds the form when no value is in
 *                                initialConfig (booleans, numbers, etc).
 *
 * Unsupported shapes fall back to a `<Textarea>` containing the JSON value,
 * which is parsed on submit. The only enabled provider's schema in v1
 * (LinkedIn — 3 fields, all supported) renders fully. Future provider
 * schemas land alongside their integration stories.
 */

'use client';

import { useCallback, useEffect, useState, type ReactElement } from 'react';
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
import { type ZodTypeAny } from 'zod';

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
  /** Value from `.default(...)` if the schema declared one, else undefined. */
  defaultValue: unknown | undefined;
  type: FieldKind;
}

// Zod schemas can come from a different `zod` instance than the one the UI
// imports (the @payezy/contracts package ships with its own zod dep — pnpm
// may or may not dedupe). `instanceof z.ZodObject` would return false in that
// case. Detect types via `_def.typeName` instead — a stable string set across
// zod 3.x. Pure structural typing makes this robust to multi-version layouts.
type ZodInternal = ZodTypeAny & {
  _def: {
    typeName: string;
    innerType?: ZodTypeAny;
    type?: ZodTypeAny;
    checks?: ReadonlyArray<{ kind: string; value?: unknown }>;
    values?: readonly string[];
    defaultValue?: () => unknown;
  };
  shape?: Record<string, ZodTypeAny>;
  options?: readonly string[];
  element?: ZodTypeAny;
  unwrap?: () => ZodTypeAny;
};

function typeNameOf(schema: ZodTypeAny): string {
  return ((schema as ZodInternal)._def?.typeName as string) ?? '';
}

/**
 * Strip ZodOptional + ZodDefault wrappers off a field schema and return the
 * core type alongside the metadata we need to render the form correctly.
 *
 * Why this is non-trivial: a field like `z.boolean().default(true)` is a
 * ZodDefault wrapping a ZodBoolean — calling `describeField` on the outer
 * ZodDefault would fall through to the JSON-textarea fallback. We also need
 * the `.default(...)` value to seed the form when no initialConfig was
 * provided; without it a `boolean().default(true)` field starts OFF. Order
 * matters: Zod allows `.optional().default(x)` and `.default(x).optional()`,
 * so peel layers in a loop until we hit a bare type.
 */
function unwrapField(node: ZodTypeAny): {
  core: ZodTypeAny;
  optional: boolean;
  defaultValue: unknown | undefined;
} {
  let current = node;
  let optional = false;
  let defaultValue: unknown | undefined;
  // Bound the loop defensively in case of a pathological self-referential
  // schema — three layers is more than any real registry schema uses.
  for (let i = 0; i < 5; i++) {
    const tn = typeNameOf(current);
    if (tn === 'ZodOptional') {
      optional = true;
      current = (current as ZodInternal)._def.innerType ?? current;
      continue;
    }
    if (tn === 'ZodDefault') {
      const fn = (current as ZodInternal)._def.defaultValue;
      if (typeof fn === 'function' && defaultValue === undefined) {
        try {
          defaultValue = fn();
        } catch {
          // Zod's defaultValue thunk should be pure but never throw — swallow
          // defensively so a broken schema can't blow up the whole drawer.
        }
      }
      current = (current as ZodInternal)._def.innerType ?? current;
      continue;
    }
    break;
  }
  return { core: current, optional, defaultValue };
}

function describeSchema(schema: ZodTypeAny): Field[] {
  if (typeNameOf(schema) !== 'ZodObject') return [];
  const shape = (schema as ZodInternal).shape;
  if (!shape) return [];
  return Object.entries(shape).map(([name, inner]) => {
    const { core, optional, defaultValue } = unwrapField(inner);
    return { name, optional, defaultValue, type: describeField(core) };
  });
}

function describeField(node: ZodTypeAny): FieldKind {
  const tn = typeNameOf(node);
  if (tn === 'ZodEnum') {
    const options =
      (node as ZodInternal).options ??
      ((node as ZodInternal)._def.values as readonly string[] | undefined) ??
      [];
    return { kind: 'enum', options: [...options] };
  }
  if (tn === 'ZodString') {
    // Multiline if max length isn't tight (no max counts as "long enough to
    // need a textarea" — descriptive copy fits this). Zod's check union
    // includes string-valued kinds (`includes`, `startsWith`) so we treat
    // `value` as `unknown` and narrow.
    const checks = (node as ZodInternal)._def.checks;
    const maxCheck = checks?.find((c: { kind: string; value?: unknown }) => c.kind === 'max');
    const maxLen = typeof maxCheck?.value === 'number' ? maxCheck.value : undefined;
    return { kind: 'string', multiline: maxLen === undefined ? true : maxLen > 200 };
  }
  if (tn === 'ZodArray') {
    const element = (node as ZodInternal).element ?? (node as ZodInternal)._def.type;
    if (element && typeNameOf(element) === 'ZodString') {
      return { kind: 'array-of-string' };
    }
  }
  if (tn === 'ZodBoolean') return { kind: 'boolean' };
  if (tn === 'ZodNumber') return { kind: 'number' };
  return { kind: 'fallback' };
}

function defaultValueForField(field: Field): unknown {
  // Prefer a schema-declared `.default(...)` so e.g. a boolean toggle that the
  // contract marks `default(true)` starts ON instead of OFF when no existing
  // config is loaded. Only fall back to the type-shape default when no
  // schema-level default was set.
  if (field.defaultValue !== undefined) return field.defaultValue;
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
            <ArrayChipInput
              id={id}
              value={Array.isArray(f.value) ? (f.value as string[]) : []}
              onChange={f.onChange}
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
            <Switch id={id} checked={!!f.value} onCheckedChange={f.onChange} />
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

// ── chips-style array input ──────────────────────────────────────────────────
//
// Holds the typed text in local `draft` state so commas/spaces don't get
// round-tripped through the parsed array (which would reset the caret on
// every keystroke). On every change the parsed string[] is forwarded to RHF.

interface ArrayChipInputProps {
  id: string;
  value: string[];
  onChange: (next: string[]) => void;
}

function ArrayChipInput({ id, value, onChange }: ArrayChipInputProps) {
  const initialJoined = value.join(', ');
  const [draft, setDraft] = useState(initialJoined);

  // Re-sync if the upstream value changes externally (e.g. defaultValues
  // reset). Only fire when the *parsed* shape diverges from the draft —
  // avoids overwriting the user's intermediate typing.
  useEffect(() => {
    const parsed = draft.split(',').map((s) => s.trim()).filter(Boolean);
    if (parsed.join('|') !== value.join('|')) {
      setDraft(value.join(', '));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value.join('|')]);

  return (
    <Input
      id={id}
      value={draft}
      onChange={(e) => {
        const text = e.target.value;
        setDraft(text);
        onChange(text.split(',').map((s) => s.trim()).filter(Boolean));
      }}
      placeholder="Hiring, Jobs, Remote"
      className="text-[13px]"
    />
  );
}

// ── label humaniser ─────────────────────────────────────────────────────────

function humanise(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}
