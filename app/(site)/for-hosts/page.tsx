import type { Metadata } from 'next';
import { BadgeCheck, Camera, ClipboardCheck, Inbox, UserCheck, Wallet, UserPlus } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { FaqList } from '@/components/layout/FaqList';
import { FAQ } from '@/lib/content';

export const metadata: Metadata = {
  title: 'List your place',
  description: 'List a room, flat, house or shop on HamroSpace. You decide who stays, and guests pay through the platform.',
  alternates: { canonical: '/for-hosts' },
};

const VALUE = [
  { icon: UserCheck, title: 'You decide who stays', text: 'Accept or decline every request.' },
  { icon: BadgeCheck, title: 'A Verified badge', text: 'Places our team verifies stand out in search.' },
  { icon: Wallet, title: 'Payment through the platform', text: 'Guests pay the booking fee online with Khalti or eSewa.' },
];
const STEPS = [
  { icon: UserPlus, title: 'Create an account', text: 'Sign up and verify your email.' },
  { icon: Camera, title: 'Add your place', text: 'Describe it, set the price and add photos.' },
  { icon: ClipboardCheck, title: 'We review it', text: 'Our team checks it before it goes live.' },
  { icon: Inbox, title: 'Receive requests', text: 'Accept the guests you want.' },
];

export default function ForHostsPage() {
  return (
    <div className="container-page py-12 lg:py-16">
      <h1 className="max-w-2xl text-[40px] font-extrabold leading-[48px] tracking-[-0.8px] sm:text-5xl sm:leading-[56px]">Have a place to rent? List it on HamroSpace</h1>
      <p className="mt-4 max-w-xl text-lg leading-8">Reach people searching near you, and stay in control of who stays.</p>
      <div className="mt-8"><ButtonLink href="/login?from=/host" size="lg">List your place</ButtonLink></div>

      <ul className="mt-16 grid gap-6 md:grid-cols-3">
        {VALUE.map(({ icon: Icon, title, text }) => (
          <li key={title} className="rounded-card border border-line p-6">
            <Icon className="h-7 w-7 text-accent" aria-hidden />
            <h2 className="mt-3 text-lg font-bold">{title}</h2>
            <p className="mt-1.5 text-[15px]">{text}</p>
          </li>
        ))}
      </ul>

      <section className="mt-20" aria-labelledby="steps-h">
        <h2 id="steps-h" className="text-[28px] font-extrabold tracking-tight">How listing works</h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-base font-extrabold text-white">{i + 1}</span>
              <h3 className="mt-4 flex items-center gap-2 text-lg font-bold"><Icon className="h-5 w-5 text-muted" aria-hidden />{title}</h3>
              <p className="mt-1.5 text-[15px]">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-20 max-w-3xl" aria-labelledby="hf">
        <h2 id="hf" className="text-[28px] font-extrabold tracking-tight">Questions hosts ask</h2>
        <div className="mt-6"><FaqList items={FAQ.filter((f) => ['How do I list my place?', 'How are places verified?', 'Which payment methods can I use?'].includes(f.q))} /></div>
      </section>
    </div>
  );
}
