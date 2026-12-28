'use client';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';
import { Img } from '../ui/Img';
import { Modal } from '../ui/Modal';
import type { PublicImage } from '@/lib/types';
import { cn } from '@/lib/cn';

export function Gallery({ images, title }: { images: PublicImage[]; title: string }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [idx, setIdx] = useState(0);

  const show = (i: number) => {
    setIdx(i);
    setOpen(true);
  };
  const go = (d: number) => setIdx((i) => (i + d + images.length) % images.length);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % images.length);
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + images.length) % images.length);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, images.length]);

  if (!images.length) {
    return <div className="aspect-[4/3] w-full overflow-hidden rounded-card bg-line"><Img src={null} alt={`No photos yet for ${title}`} /></div>;
  }

  const current = images[Math.min(active, images.length - 1)];
  const thumbs = images.slice(0, 8);

  return (
    <>
      <div className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
        <div className="relative">
          <button type="button" onClick={() => show(active)} aria-label={`Open photo ${active + 1}`} className="relative block aspect-[4/3] w-full overflow-hidden bg-line">
            <Img src={current.url} alt={current.alt} priority />
          </button>
          {images.length > 1 && (
            <button
              type="button"
              onClick={() => show(active)}
              className="absolute bottom-3 right-3 flex min-h-[44px] items-center gap-2 rounded-btn border border-ink bg-surface/95 px-3.5 text-sm font-bold text-ink shadow-card backdrop-blur hover:bg-subtle"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden /> All photos ({images.length})
            </button>
          )}
        </div>
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto border-t border-line p-2">
            {thumbs.map((im, i) => (
              <button
                key={im.url + i}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  'relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition',
                  i === active ? 'border-brand' : 'border-transparent opacity-75 hover:opacity-100',
                )}
              >
                <Img src={im.url} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={`${title}: photo ${idx + 1} of ${images.length}`} variant="full">
        <div className="mx-auto flex h-full max-w-5xl flex-col items-center justify-center gap-4">
          <div className="relative flex w-full flex-1 items-center justify-center">
            {images.length > 1 && (
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-0 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-surface shadow-card hover:bg-subtle">
                <ChevronLeft className="h-6 w-6 text-ink" aria-hidden />
              </button>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[idx].url} alt={images[idx].alt} className="max-h-[70vh] w-auto max-w-full rounded-control object-contain" />
            {images.length > 1 && (
              <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-0 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-surface shadow-card hover:bg-subtle">
                <ChevronRight className="h-6 w-6 text-ink" aria-hidden />
              </button>
            )}
          </div>
          <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
            {images.map((im, i) => (
              <button key={im.url + i} type="button" onClick={() => setIdx(i)} aria-label={`Photo ${i + 1}`} aria-current={i === idx} className={cn('h-16 w-24 shrink-0 overflow-hidden rounded-control border-2', i === idx ? 'border-brand' : 'border-transparent opacity-70 hover:opacity-100')}>
                <Img src={im.url} alt="" />
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </>
  );
}
