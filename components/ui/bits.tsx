import { AlertCircle, BadgeCheck, Info, Star } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { ReactNode } from 'react';

export function Tag({ children, tone = 'neutral', className }: { children: ReactNode; tone?: 'neutral' | 'verified' | 'warn' | 'bad'; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
        tone === 'neutral' && 'bg-subtle text-body',
        tone === 'verified' && 'bg-success-soft text-success',
        tone === 'warn' && 'bg-warn-soft text-warn',
        tone === 'bad' && 'bg-danger-soft text-danger',
        className,
      )}
    >
      {tone === 'verified' && <BadgeCheck className="h-3.5 w-3.5" aria-hidden />}
      {children}
    </span>
  );
}

export function Stars({ rating, count, className }: { rating: number; count?: number; className?: string }) {
  if (!count) return <span className={cn('text-[13px] font-semibold text-muted', className)}>New</span>;
  return (
    <span className={cn('inline-flex items-center gap-1 text-[13px] font-semibold text-ink', className)}>
      <Star className="h-3.5 w-3.5 fill-star text-star" aria-hidden />
      <span className="tnum">{rating.toFixed(1)}</span>
      <span className="font-medium text-muted">({count})</span>
      <span className="sr-only">out of 5 stars from {count} reviews</span>
    </span>
  );
}

export function StarRow({ value }: { value: number }) {
  return (
    <span className="inline-flex" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn('h-4 w-4', i <= Math.round(value) ? 'fill-star text-star' : 'text-edge')} aria-hidden />
      ))}
    </span>
  );
}

export function Notice({ children, icon, tone = 'info', className }: { children: ReactNode; icon?: ReactNode; tone?: 'info' | 'warn' | 'good' | 'bad'; className?: string }) {
  const Icon = tone === 'bad' || tone === 'warn' ? AlertCircle : Info;
  return (
    <div
      role={tone === 'bad' ? 'alert' : undefined}
      className={cn(
        'flex items-start gap-3 rounded-control border p-3.5 text-sm',
        tone === 'info' && 'border-line bg-subtle text-body',
        tone === 'good' && 'border-success/30 bg-success-soft text-ink',
        tone === 'warn' && 'border-warn/30 bg-warn-soft text-ink',
        tone === 'bad' && 'border-danger/30 bg-danger-soft text-ink',
        className,
      )}
    >
      <span className="mt-0.5 shrink-0 text-muted">{icon ?? <Icon className="h-[18px] w-[18px]" aria-hidden />}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-14 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand-softink">{icon}</div>
      <h2 className="text-xl font-bold text-ink">{title}</h2>
      {children && <p className="mt-2 text-[15px] leading-relaxed text-body">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-control bg-line', className)} />;
}

export function CardSkeleton() {
  return (
    <div aria-hidden>
      <Skeleton className="aspect-[4/3] w-full rounded-card" />
      <Skeleton className="mt-3 h-4 w-3/4" />
      <Skeleton className="mt-2 h-3 w-1/2" />
      <Skeleton className="mt-3 h-4 w-1/3" />
    </div>
  );
}

export function Avatar({ name, url, size = 40 }: { name?: string; url?: string | null; size?: number }) {
  const ini = (name ?? 'U').trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase() || 'U';
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" width={size} height={size} className="rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-softink"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {ini}
    </span>
  );
}
