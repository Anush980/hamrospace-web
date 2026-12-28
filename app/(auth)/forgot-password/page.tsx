import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/AuthShell';
import { ForgotForm } from '@/components/auth/forms';

export const metadata: Metadata = { title: 'Forgot your password?' };
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return (
    <AuthShell title="Forgot your password?" subtitle="Enter your email and we’ll send you a code." closeHref={one(sp.from)?.startsWith('/') && !one(sp.from)?.startsWith('//') ? one(sp.from) : '/'}>
      <ForgotForm  />
    </AuthShell>
  );
}
