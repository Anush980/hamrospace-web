'use client';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '../ui/Button';
import { Select, TextArea, TextField } from '../ui/Field';
import { useToast } from '../ui/Toast';
import { api } from '@/lib/client/api';
import { ApiError, fieldError, friendlyMessage } from '@/lib/errors';

export interface ProfileData {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  addressType?: 'HOME' | 'OFFICE' | 'WORK' | null;
  address?: string;
  bio?: string;
  payoutKhaltiNumber?: string;
  payoutAccountDetails?: string;
  isEmailVerified?: boolean;
  profileImageUrl?: string;
  createdAt?: string;
}

const ADDRESS_TYPES = [
  { v: '', label: 'Not set' },
  { v: 'HOME', label: 'Home' },
  { v: 'OFFICE', label: 'Office' },
  { v: 'WORK', label: 'Work' },
];

export function ProfileForm({ profile, onDone }: { profile?: ProfileData; onDone?: () => void }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<ApiError | null>(null);
  const [form, setForm] = useState({
    fullName: profile?.fullName ?? '',
    phoneNumber: profile?.phoneNumber ?? '',
    whatsappNumber: profile?.whatsappNumber ?? '',
    addressType: profile?.addressType ?? '',
    address: profile?.address ?? '',
    bio: profile?.bio ?? '',
    payoutKhaltiNumber: profile?.payoutKhaltiNumber ?? '',
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await api('v1/profile/me', {
        method: 'PATCH',
        body: {
          fullName: form.fullName.trim(),
          phoneNumber: form.phoneNumber.trim() || null,
          whatsappNumber: form.whatsappNumber.trim() || null,
          addressType: form.addressType || null,
          address: form.address.trim() || null,
          bio: form.bio.trim() || null,
          payoutKhaltiNumber: form.payoutKhaltiNumber.trim() || null,
        },
      });
      await qc.invalidateQueries({ queryKey: ['profile'] });
      toast.push('Profile updated', 'success');
      onDone?.();
    } catch (e) {
      setErr(e instanceof ApiError ? e : null);
      toast.push(friendlyMessage(e), 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-4" aria-label="Edit profile">
      <TextField label="Full name" value={form.fullName} onChange={set('fullName')} error={fieldError(err, 'fullName')} autoComplete="name" />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Phone number" value={form.phoneNumber} onChange={set('phoneNumber')} error={fieldError(err, 'phoneNumber')} inputMode="tel" autoComplete="tel" />
        <TextField label="WhatsApp number" value={form.whatsappNumber} onChange={set('whatsappNumber')} error={fieldError(err, 'whatsappNumber')} inputMode="tel" />
      </div>
      <div className="grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
        <Select label="Address type" value={form.addressType} onChange={set('addressType')}>
          {ADDRESS_TYPES.map((a) => <option key={a.v} value={a.v}>{a.label}</option>)}
        </Select>
        <TextField label="Address" value={form.address} onChange={set('address')} error={fieldError(err, 'address')} autoComplete="street-address" />
      </div>
      <TextArea label="About you" value={form.bio} onChange={set('bio')} error={fieldError(err, 'bio')} hint="A short bio shown to hosts and guests." maxLength={500} />
      <TextField
        label="Khalti payout number"
        value={form.payoutKhaltiNumber}
        onChange={set('payoutKhaltiNumber')}
        error={fieldError(err, 'payoutKhaltiNumber')}
        hint="Only needed if you host a place and receive payouts."
        inputMode="tel"
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={saving}>Save changes</Button>
        {onDone && <Button type="button" variant="ghost" onClick={onDone}>Cancel</Button>}
      </div>
    </form>
  );
}
