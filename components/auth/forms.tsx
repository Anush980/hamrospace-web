'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, User } from 'lucide-react';
import { Button } from '../ui/Button';
import { Checkbox, TextField } from '../ui/Field';
import { Notice } from '../ui/bits';
import { useSession } from '../providers/SessionProvider';
import { authCall } from '@/lib/client/api';
import { fieldError, friendlyMessage } from '@/lib/errors';
import { safeFrom } from '@/lib/query';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type Errs = Record<string, string | undefined>;

function useSubmit() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errs, setErrs] = useState<Errs>({});
  return { loading, setLoading, error, setError, errs, setErrs };
}

function serverErrors(e: unknown, fields: string[]): Errs {
  const out: Errs = {};
  for (const f of fields) out[f] = fieldError(e, f);
  return out;
}

export function LoginForm({ from }: { from?: string }) {
  const router = useRouter();
  const { refresh } = useSession();
  const target = safeFrom(from, '/');
  const s = useSubmit();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Errs = {};
    if (!EMAIL.test(email.trim())) errs.email = 'Enter a valid email address.';
    if (!password) errs.password = 'Enter your password.';
    s.setErrs(errs);
    s.setError(null);
    if (Object.keys(errs).length) return;
    s.setLoading(true);
    try {
      await authCall('login', { email: email.trim(), password, rememberMe: remember });
      await refresh();
      router.replace(target);
      router.refresh();
    } catch (err) {
      s.setErrs(serverErrors(err, ['email', 'password']));
      s.setError(friendlyMessage(err, 'We couldn’t log you in. Check your email and password.'));
      s.setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {s.error && <Notice tone="bad">{s.error}</Notice>}
      <TextField label="Email" type="email" autoComplete="username" inputMode="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={s.errs.email} icon={<Mail className="h-4 w-4" />} />
      <TextField label="Password" type="password" autoComplete="current-password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} error={s.errs.password} icon={<Lock className="h-4 w-4" />} />
      <div className="flex items-center justify-between">
        <Checkbox checked={remember} onChange={(e) => setRemember(e.target.checked)} label="Remember me" />
        <Link href="/forgot-password" className="min-h-[44px] content-center text-sm font-bold text-accent hover:underline">Forgot password?</Link>
      </div>
      <Button type="submit" size="lg" className="w-full" loading={s.loading}>Log in</Button>
      <p className="text-center text-sm">New to HamroSpace? <Link href={`/signup?from=${encodeURIComponent(target)}`} className="font-bold text-accent hover:underline">Create an account</Link></p>
    </form>
  );
}

export function SignupForm({ from }: { from?: string }) {
  const router = useRouter();
  const { refresh } = useSession();
  const target = safeFrom(from, '/');
  const s = useSubmit();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [terms, setTerms] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Errs = {};
    if (name.trim().length < 2) errs.fullName = 'Enter your full name.';
    if (!EMAIL.test(email.trim())) errs.email = 'Enter a valid email address.';
    if (password.length < 8) errs.password = 'Use at least 8 characters.';
    if (!terms) errs.terms = 'Please accept the terms to continue.';
    s.setErrs(errs);
    s.setError(null);
    if (Object.keys(errs).length) return;
    s.setLoading(true);
    try {
      await authCall('register', { fullName: name.trim(), email: email.trim(), password, termsAccepted: true });
      await refresh();
      router.replace(`/verify-email?from=${encodeURIComponent(target)}`);
      router.refresh();
    } catch (err) {
      s.setErrs(serverErrors(err, ['fullName', 'email', 'password']));
      s.setError(friendlyMessage(err, 'We couldn’t create your account. Please try again.'));
      s.setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {s.error && <Notice tone="bad">{s.error}</Notice>}
      <TextField label="Full name" autoComplete="name" placeholder="Your full name" value={name} onChange={(e) => setName(e.target.value)} error={s.errs.fullName} icon={<User className="h-4 w-4" />} />
      <TextField label="Email" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={s.errs.email} icon={<Mail className="h-4 w-4" />} />
      <TextField label="Password" type="password" autoComplete="new-password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} error={s.errs.password} hint="At least 8 characters." icon={<Lock className="h-4 w-4" />} />
      <div>
        <Checkbox checked={terms} onChange={(e) => setTerms(e.target.checked)} label={<>I agree to the <Link href="/terms" className="font-bold text-accent underline" target="_blank">Terms</Link> and <Link href="/privacy" className="font-bold text-accent underline" target="_blank">Privacy Policy</Link></>} />
        {s.errs.terms && <p className="text-[13px] font-medium text-danger">{s.errs.terms}</p>}
      </div>
      <Button type="submit" size="lg" className="w-full" loading={s.loading}>Create account</Button>
      <p className="text-center text-sm">Already have an account? <Link href={`/login?from=${encodeURIComponent(target)}`} className="font-bold text-accent hover:underline">Log in</Link></p>
    </form>
  );
}

export function VerifyForm({ from }: { from?: string }) {
  const router = useRouter();
  const { user, loading: sessionLoading, refresh } = useSession();
  const target = safeFrom(from, '/');
  const s = useSubmit();
  const [code, setCode] = useState('');
  const [cool, setCool] = useState(30);
  const [sentMsg, setSentMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionLoading && !user) router.replace(`/login?from=${encodeURIComponent(`/verify-email?from=${target}`)}`);
    if (user?.isEmailVerified) router.replace(target);
  }, [sessionLoading, user, router, target]);

  useEffect(() => {
    if (cool <= 0) return;
    const t = setTimeout(() => setCool((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cool]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    s.setError(null);
    if (code.trim().length < 4) return s.setErrs({ code: 'Enter the code from your email.' });
    s.setErrs({});
    s.setLoading(true);
    try {
      await authCall('verify-email', { token: code.trim() });
      await refresh();
      router.replace(target);
      router.refresh();
    } catch (err) {
      s.setError(friendlyMessage(err, 'That code didn’t work. Check it and try again.'));
      s.setLoading(false);
    }
  }

  async function resend() {
    setSentMsg(null);
    s.setError(null);
    try {
      await authCall('resend-verification');
      setSentMsg('We sent a new code.');
      setCool(30);
    } catch (err) {
      s.setError(friendlyMessage(err, 'We couldn’t send a new code. Please try again.'));
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {s.error && <Notice tone="bad">{s.error}</Notice>}
      {sentMsg && <Notice tone="good">{sentMsg}</Notice>}
      <TextField label="Verification code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\s/g, ''))} error={s.errs.code} className="[&_input]:text-center [&_input]:text-xl [&_input]:tracking-[0.4em]" />
      <Button type="submit" size="lg" className="w-full" loading={s.loading}>Verify</Button>
      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={resend} disabled={cool > 0} className="min-h-[44px] font-bold text-accent disabled:text-muted">
          {cool > 0 ? `Resend code in ${cool}s` : 'Resend code'}
        </button>
        <Link href={target} className="min-h-[44px] content-center font-bold text-ink hover:text-accent">Verify later</Link>
      </div>
    </form>
  );
}

export function ForgotForm() {
  const router = useRouter();
  const s = useSubmit();
  const [email, setEmail] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    s.setError(null);
    if (!EMAIL.test(email.trim())) return s.setErrs({ email: 'Enter a valid email address.' });
    s.setErrs({});
    s.setLoading(true);
    try {
      await authCall('forgot-password', { email: email.trim() });
    } catch (err) {
      // Do not reveal whether an account exists; only surface connection problems.
      const msg = friendlyMessage(err);
      if (msg.startsWith('No connection')) {
        s.setError(msg);
        s.setLoading(false);
        return;
      }
    }
    router.push(`/reset-password?email=${encodeURIComponent(email.trim())}`);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {s.error && <Notice tone="bad">{s.error}</Notice>}
      <TextField label="Email" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={s.errs.email} icon={<Mail className="h-4 w-4" />} />
      <Button type="submit" size="lg" className="w-full" loading={s.loading}>Send reset code</Button>
      <p className="text-center text-sm"><Link href="/login" className="font-bold text-accent hover:underline">Back to log in</Link></p>
    </form>
  );
}

export function ResetForm({ email: initialEmail }: { email?: string }) {
  const router = useRouter();
  const s = useSubmit();
  const [email, setEmail] = useState(initialEmail ?? '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Errs = {};
    if (!EMAIL.test(email.trim())) errs.email = 'Enter a valid email address.';
    if (code.trim().length < 4) errs.code = 'Enter the code from your email.';
    if (password.length < 8) errs.password = 'Use at least 8 characters.';
    s.setErrs(errs);
    s.setError(null);
    if (Object.keys(errs).length) return;
    s.setLoading(true);
    try {
      await authCall('reset-password', { email: email.trim(), token: code.trim(), newPassword: password });
      setDone(true);
      setTimeout(() => router.push('/login'), 1800);
    } catch (err) {
      s.setError(friendlyMessage(err, 'That code didn’t work. Check it or ask for a new one.'));
      s.setLoading(false);
    }
  }

  if (done) return <Notice tone="good">Password changed. Taking you to log in…</Notice>;
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {s.error && <Notice tone="bad">{s.error}</Notice>}
      <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={s.errs.email} />
      <TextField label="Code from your email" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\s/g, ''))} error={s.errs.code} />
      <TextField label="New password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={s.errs.password} hint="At least 8 characters." />
      <Button type="submit" size="lg" className="w-full" loading={s.loading}>Change password</Button>
      <p className="text-center text-sm"><Link href="/forgot-password" className="font-bold text-accent hover:underline">Send a new code</Link></p>
    </form>
  );
}
