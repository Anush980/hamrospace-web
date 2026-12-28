import type { Metadata } from 'next';
import { FaqList } from '@/components/layout/FaqList';
import { FAQ } from '@/lib/content';

export const metadata: Metadata = { title: 'Help and FAQ', description: 'Answers about booking, payment, privacy and listing on HamroSpace.', alternates: { canonical: '/help' } };

export default function HelpPage() {
  const jsonLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  return (
    <div className="container-page max-w-3xl py-12 lg:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <h1 className="text-[40px] font-extrabold leading-[48px] tracking-[-0.8px]">Help and FAQ</h1>
      <div className="mt-8"><FaqList items={FAQ} /></div>
    </div>
  );
}
