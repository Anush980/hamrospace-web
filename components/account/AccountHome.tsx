'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { KeyRound, LogOut, Mail, Pencil } from 'lucide-react';
import { useSession } from '../providers/SessionProvider';
import { useTheme, type ThemeChoice } from '../providers/ThemeProvider';
import { Avatar, Notice, Tag } from '../ui/bits';
import { Button } from '../ui/Button';
import { ProfileForm, type ProfileData } from './ProfileForm';
import { api, authCall } from '@/lib/client/api';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/cn';

export function AccountHome() {
  const { user, refresh } = useSession();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const q = useQuery({ queryKey: ['profile'], queryFn: () => api<ProfileData>('v1/profile/me') });
  const p = q.data;
  const [editing, setEditing] = useState(false);

  async function logout() {
    try { await authCall('logout'); } catch {}
    await refresh();
    router.push('/');
    router.refresh();
  }

  const verified = user?.isEmailVerified ?? p?.isEmailVerified;
  return (
    <div className="max-w-2xl space-y-8">
      <section className="flex items-center gap-4">
        <Avatar name={user?.fullName} url={user?.profileImageUrl} size={72} />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-extrabold">{user?.fullName}</h1>
          <p className="truncate text-muted">{user?.email}</p>
        </div>
      </section>

      {verified === false && (
        <Notice tone="warn" icon={<Mail className="h-[18px] w-[18px]" aria-hidden />}>
          Your email isn’t verified yet. Verify it to book and list places.{' '}
          <Link href="/verify-email?from=/account" className="font-bold text-accent underline">Verify email</Link>
        </Notice>
      )}

      <section className="rounded-card border border-line p-5" aria-labelledby="pi">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="pi" className="text-lg font-bold">Personal info</h2>
          {!editing && (
            <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
              <Pencil className="h-4 w-4" aria-hidden /> Edit profile
            </Button>
          )}
        </div>
        {editing ? (
          <ProfileForm profile={p} onDone={() => setEditing(false)} />
        ) : (
          <>
            <dl className="mt-4 space-y-3 text-[15px]">
              <div className="flex justify-between gap-4"><dt>Name</dt><dd className="font-semibold text-ink">{p?.fullName ?? user?.fullName}</dd></div>
              <div className="flex justify-between gap-4"><dt>Email</dt><dd className="flex items-center gap-2 font-semibold text-ink">{p?.email ?? user?.email} {verified ? <Tag tone="verified">Verified</Tag> : null}</dd></div>
              {p?.phoneNumber && <div className="flex justify-between gap-4"><dt>Phone</dt><dd className="font-semibold text-ink">{p.phoneNumber}</dd></div>}
              {p?.whatsappNumber && <div className="flex justify-between gap-4"><dt>WhatsApp</dt><dd className="font-semibold text-ink">{p.whatsappNumber}</dd></div>}
              {p?.address && <div className="flex justify-between gap-4"><dt>Address</dt><dd className="text-right font-semibold text-ink">{p.address}</dd></div>}
              {p?.createdAt && <div className="flex justify-between gap-4"><dt>Member since</dt><dd className="font-semibold text-ink">{formatDate(p.createdAt)}</dd></div>}
            </dl>
            {p?.bio && <p className="mt-4 whitespace-pre-line text-[15px]">{p.bio}</p>}
          </>
        )}
      </section>

      <section className="rounded-card border border-line p-5" aria-labelledby="sec">
        <h2 id="sec" className="text-lg font-bold">Security</h2>
        <p className="mt-2 text-[15px] text-muted">Keep your account safe by updating your password.</p>
        <Link href="/account/password" className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-accent hover:underline">
          <KeyRound className="h-4 w-4" aria-hidden /> Change password
        </Link>
      </section>

      <section className="rounded-card border border-line p-5" aria-labelledby="ap">
        <h2 id="ap" className="text-lg font-bold">Appearance</h2>
        <div role="radiogroup" aria-label="Theme" className="mt-4 inline-flex rounded-full bg-subtle p-1">
          {(['light', 'dark', 'system'] as ThemeChoice[]).map((t) => (
            <button key={t} type="button" role="radio" aria-checked={theme === t} onClick={() => setTheme(t)}
              className={cn('min-h-[40px] rounded-full px-5 text-sm font-bold capitalize', theme === t ? 'bg-brand-soft text-brand-softink' : 'text-body')}>
              {t}
            </button>
          ))}
        </div>
      </section>

      <Button variant="secondary" onClick={logout}><LogOut className="h-4 w-4" aria-hidden /> Log out</Button>
    </div>
  );
}
