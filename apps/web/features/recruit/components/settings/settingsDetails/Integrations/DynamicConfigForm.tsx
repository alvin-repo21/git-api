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
 *   ZodObject                  → labelled <fieldset> group; leaves recurse
 *                                with a dotted RHF name path
 *                                (e.g. `defaultMeetingSettings.waitingRoom`)
 *   ZodOptional<X>             → unwrap, render inner with "Optional" hint
 *   ZodDefault<X>              → unwrap, render inner; the `.default(...)`
 *                                value seeds the form when no value is in
 *                                initialConfig (booleans, numbers, etc).
 *
 * Remaining unsupported shapes fall back to a `<Textarea>` containing the
 * JSON value, which is parsed on submit. Zoom (PE-288) is the first provider
 * with a nested-object field (`defaultMeetingSettings`); future provider
 * schemas land alongside their integration stories.
 */

'use client';

import { useCallback, useEffect, useState, type ReactElement } from 'react';
import { Controller, useForm, type FieldErrors } from 'react-hook-form';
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
import { Eye, EyeOff } from 'lucide-react';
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
    defaults[f.name] = buildDefaultValue(f, initObj[f.name]);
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
      {fields.map((field) =>
        renderField({ field, parentPath: '', register, control, errors, defaults }),
      )}
    </form>
  );
}

// ── schema introspection ─────────────────────────────────────────────────────

type FieldKind =
  | { kind: 'string'; multiline: boolean }
  | { kind: 'password' }
  | { kind: 'enum'; options: string[] }
  | { kind: 'array-of-string' }
  | { kind: 'boolean' }
  | { kind: 'number' }
  | { kind: 'object'; fields: Field[] }
  | { kind: 'fallback' };

interface Field {
  name: string;
  optional: boolean;
  /** Value from `.default(...)` if the schema declared one, else undefined. */
  defaultValue: unknown | undefined;
  type: FieldKind;
  /** Label override from a `.describe('{"label":"…"}')` JSON tag (PE-279). */
  label?: string;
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
    description?: string;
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
 * PE-279 — per-field UI hints ride in Zod's `.describe()` as a JSON tag, e.g.
 * `.describe('{"widget":"password","label":"API Key"}')`. Keeps the contract a
 * plain browser-safe Zod schema (no parallel meta map). A non-JSON description
 * is treated as plain helper text and ignored here.
 */
function parseFieldMeta(node: ZodTypeAny): { widget?: string; label?: string } {
  const desc = (node as ZodInternal)._def?.description;
  if (typeof desc !== 'string') return {};
  try {
    const parsed = JSON.parse(desc) as Record<string, unknown>;
    if (parsed && typeof parsed === 'object') {
      const meta: { widget?: string; label?: string } = {};
      if (typeof parsed['widget'] === 'string') meta.widget = parsed['widget'];
      if (typeof parsed['label'] === 'string') meta.label = parsed['label'];
      return meta;
    }
  } catch {
    // Non-JSON `.describe(...)` is plain helper text — no structured meta.
  }
  return {};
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
    const meta = parseFieldMeta(core);
    return {
      name,
      optional,
      defaultValue,
      type: describeField(core),
      ...(meta.label ? { label: meta.label } : {}),
    };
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
    // PE-279 — `.describe('{"widget":"password"}')` renders a masked input
    // instead of a plain text field. Checked before the textarea heuristic.
    if (parseFieldMeta(node).widget === 'password') return { kind: 'password' };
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
  // Nested config object (e.g. Zoom's `defaultMeetingSettings`). Recurse so
  // its leaves render as proper controls under a group heading rather than
  // falling through to a raw-JSON textarea. describeSchema walks the shape
  // and unwraps each leaf's optional/default, exactly as at the top level.
  if (tn === 'ZodObject') return { kind: 'object', fields: describeSchema(node) };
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
    case 'password':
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

/**
 * Resolve the form's initial value for a field, merging any existing config
 * with schema-declared defaults. Recurses into object fields so a nested
 * config like Zoom's `defaultMeetingSettings` is seeded as a fully-populated
 * object ({ waitingRoom: true, … }) rather than the raw object handed to RHF
 * unchanged — which previously coerced to "[object Object]" in the fallback
 * textarea. `??` semantics preserve a stored `false`/`0` over the default.
 */
function buildDefaultValue(field: Field, existing: unknown): unknown {
  if (field.type.kind === 'object') {
    const existingObj = (existing && typeof existing === 'object' ? existing : {}) as Record<
      string,
      unknown
    >;
    const ownDefault = (field.defaultValue && typeof field.defaultValue === 'object'
      ? field.defaultValue
      : {}) as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const sub of field.type.fields) {
      out[sub.name] = buildDefaultValue(sub, existingObj[sub.name] ?? ownDefault[sub.name]);
    }
    return out;
  }
  return existing ?? defaultValueForField(field);
}

// ── controls ────────────────────────────────────────────────────────────────

type RegisterFn = ReturnType<typeof useForm>['register'];
type ControlObj = ReturnType<typeof useForm>['control'];

/**
 * PE-286 — masked credential/config input with a show/hide toggle (PR #141
 * review follow-up). Its own component so the reveal `useState` is legal —
 * hooks can't live inside renderControl's switch. `tabIndex={-1}` keeps the
 * toggle out of the form tab order; `autoComplete="off"` stops the browser
 * offering to save the pasted secret.
 */
function PasswordField({
  id,
  registration,
}: {
  id: string;
  registration: ReturnType<RegisterFn>;
}): ReactElement {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={show ? 'text' : 'password'}
        autoComplete="off"
        {...registration}
        className="text-[13px] pr-9"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide value' : 'Show value'}
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

function renderControl(
  field: Field,
  name: string,
  register: RegisterFn,
  control: ControlObj,
  defaultValue: unknown,
): ReactElement {
  const id = name;
  switch (field.type.kind) {
    case 'string': {
      if (field.type.multiline) {
        return (
          <Textarea
            id={id}
            {...register(name)}
            rows={5}
            className="text-[13px]"
          />
        );
      }
      return <Input id={id} {...register(name)} className="text-[13px]" />;
    }
    case 'password': {
      return <PasswordField id={id} registration={register(name)} />;
    }
    case 'enum': {
      return (
        <Controller
          name={name}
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
          name={name}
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
          name={name}
          control={control}
          render={({ field: f }) => (
            <Switch id={id} checked={!!f.value} onCheckedChange={f.onChange} />
          )}
        />
      );
    }
    case 'number': {
      return (
        <Input id={id} type="number" {...register(name, { valueAsNumber: true })} className="text-[13px]" />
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
          {...register(name, {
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

// ── recursive field renderer ─────────────────────────────────────────────────
//
// Walks the described fields, composing a dotted RHF name path for nested
// object leaves (e.g. `defaultMeetingSettings.waitingRoom`). Object fields
// render as a labelled <fieldset> group; leaves delegate to renderControl.

interface RenderFieldArgs {
  field: Field;
  parentPath: string;
  register: RegisterFn;
  control: ControlObj;
  errors: FieldErrors;
  defaults: Record<string, unknown>;
}

function renderField({
  field,
  parentPath,
  register,
  control,
  errors,
  defaults,
}: RenderFieldArgs): ReactElement {
  const path = parentPath ? `${parentPath}.${field.name}` : field.name;

  if (field.type.kind === 'object') {
    return (
      <fieldset
        key={path}
        className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3"
      >
        <legend className="px-1 text-[12px] font-semibold text-slate-700">
          {humanise(field.name)}
          {field.optional && <span className="ml-1 text-slate-400 font-normal">(optional)</span>}
        </legend>
        {field.type.fields.map((sub) =>
          renderField({ field: sub, parentPath: path, register, control, errors, defaults }),
        )}
      </fieldset>
    );
  }

  const errorMessage = errorAtPath(errors, path);
  return (
    <div key={path} className="flex flex-col gap-1.5">
      <Label htmlFor={path} className="text-[12px] font-semibold text-slate-700">
        {field.label ?? humanise(field.name)}
        {field.optional && <span className="ml-1 text-slate-400 font-normal">(optional)</span>}
      </Label>
      {renderControl(field, path, register, control, valueAtPath(defaults, path))}
      {errorMessage && <p className="text-[11px] text-rose-600">{errorMessage}</p>}
    </div>
  );
}

/** Walk a dotted path through a plain object, returning undefined off-path. */
function valueAtPath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object') return (acc as Record<string, unknown>)[key];
    return undefined;
  }, obj);
}

/** Resolve the RHF error message at a dotted path (errors are nested by shape). */
function errorAtPath(errors: FieldErrors, path: string): string | undefined {
  const node = valueAtPath(errors, path);
  if (!node || typeof node !== 'object') return undefined;
  const message = (node as { message?: unknown }).message;
  return typeof message === 'string' ? message : 'Invalid';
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
