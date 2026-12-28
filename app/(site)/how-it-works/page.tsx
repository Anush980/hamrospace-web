import type { Metadata } from 'next';
import { ButtonLink } from '@/components/ui/Button';
import { HOW_STEPS } from '@/lib/content';
import { Notice } from '@/components/ui/bits';
import { Lock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'How it works',
  description: 'Search, send a booking request, pay the booking fee with Khalti or eSewa, then get the exact address.',
  alternates: { canonical: '/how-it-works' },
};

export default function HowItWorksPage() {
  return (
    <div className="container-page max-w-3xl py-12 lg:py-16">
      <h1 className="text-[40px] font-extrabold leading-[48px] tracking-[-0.8px]">How it works</h1>
      <ol className="mt-10 space-y-8">
        {HOW_STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-extrabold text-white">{i + 1}</span>
            <div><h2 className="text-xl font-bold">{s.title}</h2><p className="mt-1.5 max-w-prose text-base leading-[26px]">{s.text}</p></div>
          </li>
        ))}
      </ol>
      <Notice className="mt-12" icon={<Lock className="h-[18px] w-[18px]" aria-hidden />}>
        <p className="font-bold text-ink">Why the address is hidden at first</p>
        <p className="mt-1">The exact address is shared once the host accepts and you pay the booking fee. Until then you see the area and an approximate circle on the map.</p>
      </Notice>
      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink href="/search" size="lg">Find a place</ButtonLink>
        <ButtonLink href="/help" variant="secondary" size="lg">Read the FAQ</ButtonLink>
      </div>
    </div>
  );
}
