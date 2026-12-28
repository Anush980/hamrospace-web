'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

/** Native <dialog>: focus trap, Escape to close and focus return come from the browser. */
export function Modal({
  open, onClose, title, children, variant = 'center', footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  variant?: 'center' | 'drawer' | 'full';
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-label={title}
      className={cn(
        'bg-surface p-0 text-body shadow-pop backdrop:bg-black/50',
        variant === 'center' && 'w-[calc(100%-2rem)] max-w-lg rounded-card',
        variant === 'drawer' && 'fixed inset-y-0 left-auto right-0 m-0 h-full max-h-none w-full max-w-md rounded-none sm:rounded-l-card',
        variant === 'full' && 'fixed inset-0 m-0 h-full max-h-none w-full max-w-none rounded-none',
      )}
    >
      {open && (
        <div className="flex h-full max-h-[100dvh] flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-lg font-extrabold text-ink">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-subtle"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
          {footer && <div className="border-t border-line px-5 py-4">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}
