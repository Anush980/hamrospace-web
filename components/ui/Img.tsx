'use client';
import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Img({ src, alt, className, priority }: { src?: string | null; alt: string; className?: string; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) {
    return (
      <div className={cn('flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-subtle to-line text-muted', className)} role="img" aria-label={alt}>
        <ImageOff className="h-7 w-7" aria-hidden />
        <span className="text-[11px] font-semibold uppercase tracking-wide">No photo</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn('h-full w-full object-cover', className)}
    />
  );
}
