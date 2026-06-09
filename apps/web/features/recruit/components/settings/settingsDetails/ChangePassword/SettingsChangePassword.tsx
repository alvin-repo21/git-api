'use client';
import { CheckCircle, Pencil, EyeIcon, EyeOffIcon, XCircle, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import { Button, Input, Label } from '@payezy/ui';
import { useAuthStore } from '@/features/recruit/stores/authStore';
import { useUiStore } from '@/features/recruit/stores/uiStore';
import { changePassword } from '@/lib/auth/auth-api';

type FieldKey = 'current' | 'new' | 'confirm';
type FieldMap = Record<FieldKey, string>;
type ShowMap = Record<FieldKey, boolean>;

export const inputStyle: React.CSSProperties = {
  height: 40,
  background: 'white',
  border: '1.5px solid #cdcdcd',
  borderRadius: 10,
  padding: '0 12px',
  fontSize: 14,
  fontWeight: 500,
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s',
};

const FIELDS: { key: FieldKey; label: string; placeholder: string }[] = [
  { key: 'current', label: 'Current Password', placeholder: 'Enter current password' },
  { key: 'new', label: 'New Password', placeholder: 'Enter new password' },
  { key: 'confirm', label: 'Confirm Password', placeholder: 'Enter confirm password' },
];

const passwordRules: { id: string; label: string; test: (p: string) => boolean }[] = [
  { id: 'length', label: 'Minimum 8 characters', test: (p) => p.length >= 8 },
  { id: 'upper', label: 'At least one uppercase (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'At least one lowercase (a-z)', test: (p) => /[a-z]/.test(p) },
  { id: 'number', label: 'At least one number (0-9)', test: (p) => /[0-9]/.test(p) },
  { id: 'special', label: 'At least one special character', test: (p) => /[@#$!%^&*()\-_=+[\]{};:'",.<>?/\\|`~]/.test(p) },
];

const EMPTY_VALUES: FieldMap = { current: '', new: '', confirm: '' };
const EMPTY_ERRORS: FieldMap = { current: '', new: '', confirm: '' };
const EMPTY_SHOW: ShowMap = { current: false, new: false, confirm: false };

export default function SettingsChangePassword() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const addToast = useUiStore((s) => s.addToast);

  const [editMode, setEditMode] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [values, setValues] = useState<FieldMap>(EMPTY_VALUES);
  const [errors, setErrors] = useState<FieldMap>(EMPTY_ERRORS);
  const [show, setShow] = useState<ShowMap>(EMPTY_SHOW);

  function rulePassed(rule: (typeof passwordRules)[number]): boolean | null {
    if (!values.new) return null;
    return rule.test(values.new);
  }

  function handleEdit() {
    setEditMode(true);
    setSuccess(false);
  }

  function handleCancel() {
    setEditMode(false);
    setValues(EMPTY_VALUES);
    setErrors(EMPTY_ERRORS);
    setShow(EMPTY_SHOW);
  }

  async function handleUpdate() {
    const next: FieldMap = { current: '', new: '', confirm: '' };
    let valid = true;
    if (!values.current) {
      next.current = 'Current password is required';
      valid = false;
    }
    if (!values.new) {
      next.new = 'New password is required';
      valid = false;
    } else if (passwordRules.some((r) => !r.test(values.new))) {
      next.new = 'Password does not meet all requirements';
      valid = false;
    } else if (values.new === values.current) {
      next.new = 'New password must be different from the current password';
      valid = false;
    }
    if (values.new !== values.confirm) {
      next.confirm = 'Passwords do not match';
      valid = false;
    }
    setErrors(next);
    if (!valid) return;

    if (!accessToken) {
      addToast({ type: 'error', title: 'Session expired. Please log in again.' });
      return;
    }

    setSubmitting(true);
    try {
      await changePassword(accessToken, values.current, values.new);
      setSuccess(true);
      setEditMode(false);
      setValues(EMPTY_VALUES);
      setShow(EMPTY_SHOW);
    } catch (err) {
      const e = err as { error?: { code?: string; message?: string }; success?: boolean };
      const code = e?.error?.code ?? '';
      const msg = e?.error?.message ?? '';
      if (code === 'INCORRECT_CURRENT_PASSWORD' || msg === 'Current password is incorrect') {
        setErrors((prev) => ({ ...prev, current: 'Current password is incorrect' }));
      } else if (code === 'NEW_PASSWORD_SAME_AS_CURRENT' || msg === 'New password cannot be the same as the current password') {
        setErrors((prev) => ({ ...prev, new: 'New password must be different from the current password' }));
      } else {
        addToast({ type: 'error', title: 'Failed to update password. Please try again.' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-linear-to-br from-indigo-50 to-indigo-100 text-indigo-600">
            <LockKeyhole size="20" />
          </div>
          <div>
            <h2 className="text-[20px] font-semibold text-slate-800">Change Password</h2>
            <p className="text-[13px] text-slate-500 mt-0.5">
              Update your account password securely
            </p>
          </div>
        </div>
        {!editMode && (
          <Button
            variant="primary"
            onClick={handleEdit}
            className="flex items-center gap-2 px-4 rounded-full text-[12px] font-bold h-9"
          >
            <Pencil size={13} />
            Edit Password
          </Button>
        )}
        {editMode && (
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleCancel}
              className="flex items-center gap-2 px-4 rounded-full text-[12px] font-bold h-9"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleUpdate}
              disabled={submitting}
              className="flex items-center gap-2 px-4 rounded-full text-[12px] font-bold h-9 disabled:opacity-60"
            >
              {submitting ? 'Updating…' : 'Update Password'}
            </Button>
          </div>
        )}
      </div>
      <div className="shrink-0 rounded-2xl overflow-hidden sticky top-22 bg-white/90 backdrop-blur-xl border border-black/4 shadow-sm">
        <div className="p-8">
          {success && (
            <div className="flex items-center gap-2 text-[13px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-5">
              <CheckCircle size={15} className="shrink-0" />
              Your password has been updated successfully. A confirmation email has been sent.
            </div>
          )}

          <div className="flex gap-6 pb-1">
            {/* Fields */}
            <div className="flex-1 space-y-6">
              {FIELDS.map(({ key, label, placeholder }) => (
                <div key={key}>
                  <Label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1.5">
                    {label}
                    <span className="text-red-500 ml-0.5">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      style={inputStyle}
                      type={show[key] ? 'text' : 'password'}
                      placeholder={editMode ? placeholder : '••••••••'}
                      disabled={!editMode}
                      value={values[key]}
                      onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
                      className={`w-full rounded-xl border px-4 py-2.5 text-[14px] pr-10 outline-none transition-colors ${
                        errors[key]
                          ? 'border-red-300 bg-white focus:border-red-400'
                          : editMode
                            ? 'border-gray-200 bg-white focus:border-indigo-400'
                            : 'border-gray-200 bg-gray-50 text-gray-400 cursor-default'
                      }`}
                    />
                    <Button
                      variant="ghost"
                      tabIndex={-1}
                      disabled={!editMode}
                      onClick={() => setShow((s) => ({ ...s, [key]: !s[key] }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 disabled:cursor-default disabled:hover:text-gray-400 transition-colors p-0.5 h-8 w-8"
                    >
                      {show[key] ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                    </Button>
                  </div>
                  {errors[key] && (
                    <div className="flex items-center gap-1 mt-1 text-[12px] text-red-500">
                      <XCircle size={12} />
                      {errors[key]}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Password rules panel */}
            <div className="w-64 shrink-0 bg-gray-50 rounded-xl border border-gray-200 p-4 self-start">
              <p className="text-[11px] font-bold text-gray-700 uppercase tracking-wide mb-3">
                Password Requirements
              </p>
              <div className="space-y-2">
                {passwordRules.map((rule) => {
                  const passed = rulePassed(rule);
                  return (
                    <div key={rule.id} className="flex items-center gap-2 text-[13px]">
                      <span className="shrink-0">
                        {passed === null ? (
                          <span className="text-gray-400 text-base leading-none">·</span>
                        ) : passed ? (
                          <CheckCircle size={13} className="text-emerald-500" />
                        ) : (
                          <XCircle size={13} className="text-red-400" />
                        )}
                      </span>
                      <span
                        className={
                          passed === null
                            ? 'text-gray-500'
                            : passed
                              ? 'text-emerald-600'
                              : 'text-red-500'
                        }
                      >
                        {rule.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
