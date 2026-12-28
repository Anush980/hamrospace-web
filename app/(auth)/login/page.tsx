import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/AuthShell';
import { LoginForm } from '@/components/auth/forms';

export const metadata: Metadata = { title: 'Log in' };
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return (
    <AuthShell title="Log in" subtitle="Welcome back." closeHref={one(sp.from)?.startsWith('/') && !one(sp.from)?.startsWith('//') ? one(sp.from) : '/'}>
      <LoginForm from={one(sp.from)} />
    </AuthShell>
  );
}
