import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Notice } from '@/components/ui/bits';

const DOCS: Record<string, { title: string; note: string }> = {
  about: { title: 'About HamroSpace', note: 'Company story and team details' },
  contact: { title: 'Contact us', note: 'Support email, phone and company address' },
  terms: { title: 'Terms of service', note: 'Legal terms, refund and cancellation policy' },
  privacy: { title: 'Privacy policy', note: 'How personal data is collected and used' },
};

export function generateStaticParams() {
  return Object.keys(DOCS).map((doc) => ({ doc }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const d = DOCS[(await params).doc];
  return d ? { title: d.title, alternates: { canonical: `/${(await params).doc}` } } : {};
}

export default async function DocPage({ params }: { params: Promise<{ doc: string }> }) {
  const d = DOCS[(await params).doc];
  if (!d) notFound();
  return (
    <div className="container-page max-w-3xl py-12 lg:py-16">
      <h1 className="text-[40px] font-extrabold leading-[48px] tracking-[-0.8px]">{d.title}</h1>
      <Notice className="mt-8" tone="warn">
        <p className="font-bold text-ink">Placeholder: text to be provided by the owner</p>
        <p className="mt-1">{d.note} will appear here. Nothing on this page is final.</p>
      </Notice>
    </div>
  );
}
