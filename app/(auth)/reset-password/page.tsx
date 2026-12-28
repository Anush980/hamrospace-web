import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/AuthShell';
import { ResetForm } from '@/components/auth/forms';

export const metadata: Metadata = { title: 'Choose a new password' };
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function Page({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return (
    <AuthShell title="Choose a new password" subtitle="Enter the code we emailed you and a new password." closeHref={one(sp.from)?.startsWith('/') && !one(sp.from)?.startsWith('//') ? one(sp.from) : '/'}>
      <ResetForm email={one(sp.email)} />
    </AuthShell>
  );
}
