import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/AuthShell';
import { SignupForm } from '@/components/auth/forms';

export const metadata: Metadata = { title: 'Create your account' };
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return (
    <AuthShell title="Create your account" subtitle="Book places and keep track of your requests." closeHref={one(sp.from)?.startsWith('/') && !one(sp.from)?.startsWith('//') ? one(sp.from) : '/'}>
      <SignupForm from={one(sp.from)} />
    </AuthShell>
  );
}
