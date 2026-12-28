import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/AuthShell';
import { VerifyForm } from '@/components/auth/forms';

export const metadata: Metadata = { title: 'Verify your email' };
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return (
    <AuthShell title="Verify your email" subtitle="We sent a code to your email address. Enter it below." closeHref={one(sp.from)?.startsWith('/') && !one(sp.from)?.startsWith('//') ? one(sp.from) : '/'}>
      <VerifyForm from={one(sp.from)} />
    </AuthShell>
  );
}
