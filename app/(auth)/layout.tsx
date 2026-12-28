import type { Metadata } from 'next';

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <main id="main" className="flex min-h-screen items-start justify-center bg-subtle px-4 py-10 sm:items-center">{children}</main>;
}
