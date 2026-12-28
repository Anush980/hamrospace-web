import Link from 'next/link';
import { X } from 'lucide-react';
import { Logo } from '../layout/Logo';

export function AuthShell({ title, subtitle, children, closeHref = '/' }: { title: string; subtitle?: string; children: React.ReactNode; closeHref?: string }) {
  return (
    <div className="relative w-full max-w-md rounded-card border border-line bg-surface p-6 shadow-card sm:p-8">
      <Link href={closeHref} aria-label="Close" className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-subtle">
        <X className="h-5 w-5" aria-hidden />
      </Link>
      <Logo />
      <h1 className="mt-6 text-[28px] font-extrabold leading-9 tracking-tight">{title}</h1>
      {subtitle && <p className="mt-2 text-[15px]">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}
