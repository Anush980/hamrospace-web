'use client';
import { Bookmark } from 'lucide-react';
import { useSaved } from '@/lib/client/useSaved';
import { cn } from '@/lib/cn';

export function SaveButton({ id, title, className, withLabel }: { id: string; title: string; className?: string; withLabel?: boolean }) {
  const { isSaved, toggle } = useSaved();
  const saved = isSaved(id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(id);
      }}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved places` : `Save ${title}`}
      className={cn(
        'z-10 flex items-center justify-center gap-2 rounded-full text-ink transition-colors',
        withLabel ? 'min-h-[44px] px-4 font-semibold hover:bg-subtle' : 'h-10 w-10 bg-surface/90 shadow-card hover:bg-surface',
        className,
      )}
    >
      <Bookmark className={cn('h-5 w-5', saved && 'fill-brand text-brand')} aria-hidden />
      {withLabel && <span className="text-sm">{saved ? 'Saved' : 'Save'}</span>}
    </button>
  );
}
