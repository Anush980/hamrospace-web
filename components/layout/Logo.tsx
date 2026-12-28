import Link from 'next/link';
import { cn } from '@/lib/cn';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="10 0 80 98" className={className} aria-hidden="true" focusable="false">
      <path fill="#C8102E" d="M50 94C50 94 16 62 16 38a34 34 0 0 1 68 0C84 62 50 94 50 94Z" />
      <path fill="#fff" d="M50 22 71 39h-5v18H34V39h-5Z" />
      <rect x="45.5" y="43" width="9" height="14" rx="1.5" fill="#C8102E" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('text-xl font-extrabold tracking-tight text-ink', className)}>
      Hamro<span className="text-brand">Space</span>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="HamroSpace home" className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark className="h-8 w-auto" />
      <Wordmark />
    </Link>
  );
}
