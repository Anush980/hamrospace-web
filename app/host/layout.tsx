import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function HostLayout({ children }: { children: React.ReactNode }) {
  return (<><Header /><main id="main" className="container-page max-w-2xl py-16">{children}</main><Footer /></>);
}
