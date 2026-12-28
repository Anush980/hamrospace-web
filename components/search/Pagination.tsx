import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { toSearchParams, type SearchState } from '@/lib/search';
import { cn } from '@/lib/cn';

export function Pagination({ state, totalPages }: { state: SearchState; totalPages: number }) {
  if (totalPages <= 1) return null;
  const href = (p: number) => {
    const qs = toSearchParams({ ...state, page: p }).toString();
    return `/search${qs ? `?${qs}` : ''}`;
  };
  const cur = state.page;
  const pages: number[] = [];
  for (let p = Math.max(1, cur - 2); p <= Math.min(totalPages, cur + 2); p++) pages.push(p);
  const base = 'flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-bold';
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-1.5">
      {cur > 1 && <Link href={href(cur - 1)} aria-label="Previous page" className={cn(base, 'border border-edge text-ink hover:bg-subtle')}><ChevronLeft className="h-4 w-4" aria-hidden /></Link>}
      {pages.map((p) => (
        <Link key={p} href={href(p)} aria-current={p === cur ? 'page' : undefined} className={cn(base, p === cur ? 'bg-brand text-white' : 'text-ink hover:bg-subtle')}>{p}</Link>
      ))}
      {cur < totalPages && <Link href={href(cur + 1)} aria-label="Next page" className={cn(base, 'border border-edge text-ink hover:bg-subtle')}><ChevronRight className="h-4 w-4" aria-hidden /></Link>}
    </nav>
  );
}
