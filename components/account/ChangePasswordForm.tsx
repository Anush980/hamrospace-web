'use client';
import { useState } from 'react';
import { Button } from '../ui/Button';
import { TextField } from '../ui/Field';
import { useToast } from '../ui/Toast';
import { api } from '@/lib/client/api';
import { ApiError, fieldError, friendlyMessage } from '@/lib/errors';

export function ChangePasswordForm() {
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<ApiError | null>(null);
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [localError, setLocalError] = useState<string | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);
    if (form.newPassword.length < 8) return setLocalError('New password must be at least 8 characters.');
    if (form.newPassword !== form.confirmPassword) return setLocalError('The two new passwords do not match.');
    setSaving(true);
    setErr(null);
    try {
      await api('v1/auth/change-password', {
        method: 'POST',
        body: { currentPassword: form.currentPassword, newPassword: form.newPassword },
      });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.push('Password changed', 'success');
    } catch (e) {
      setErr(e instanceof ApiError ? e : null);
      toast.push(friendlyMessage(e), 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-4" aria-label="Change password">
      <TextField
        label="Current password"
        type="password"
        value={form.currentPassword}
        onChange={set('currentPassword')}
        error={fieldError(err, 'currentPassword')}
        autoComplete="current-password"
        required
      />
      <TextField
        label="New password"
        type="password"
        value={form.newPassword}
        onChange={set('newPassword')}
        error={fieldError(err, 'newPassword') ?? localError ?? undefined}
        hint="At least 8 characters."
        autoComplete="new-password"
        required
      />
      <TextField
        label="Confirm new password"
        type="password"
        value={form.confirmPassword}
        onChange={set('confirmPassword')}
        autoComplete="new-password"
        required
      />
      <Button type="submit" loading={saving}>Change password</Button>
    </form>
  );
}
