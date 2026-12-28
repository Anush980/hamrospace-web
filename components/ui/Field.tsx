'use client';
import { forwardRef, useId, useState, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/cn';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const TextField = forwardRef<HTMLInputElement, FieldProps>(function TextField(
  { label, error, hint, className, type = 'text', id, ...rest },
  ref,
) {
  const auto = useId();
  const fid = id ?? auto;
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const describedBy = error ? `${fid}-err` : hint ? `${fid}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={fid} className="mb-1.5 block text-[13px] font-bold text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={fid}
          type={isPassword && show ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'min-h-[48px] w-full rounded-control border bg-surface px-3.5 text-[15px] text-ink placeholder:text-muted',
            'focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25',
            error ? 'border-danger' : 'border-edge',
            isPassword && 'pr-12',
          )}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Hide password' : 'Show password'}
            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-control text-muted hover:text-ink"
          >
            {show ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${fid}-err`} className="mt-1.5 text-[13px] font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${fid}-hint`} className="mt-1.5 text-[13px] text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

interface AreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function TextArea({ label, error, hint, className, id, ...rest }: AreaProps) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div className={className}>
      <label htmlFor={fid} className="mb-1.5 block text-[13px] font-bold text-ink">
        {label}
      </label>
      <textarea
        id={fid}
        aria-invalid={error ? true : undefined}
        className={cn(
          'min-h-[96px] w-full rounded-control border bg-surface px-3.5 py-3 text-[15px] text-ink placeholder:text-muted',
          'focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25',
          error ? 'border-danger' : 'border-edge',
        )}
        {...rest}
      />
      {error ? <p className="mt-1.5 text-[13px] font-medium text-danger">{error}</p> : hint ? <p className="mt-1.5 text-[13px] text-muted">{hint}</p> : null}
    </div>
  );
}

export function Checkbox({ label, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: React.ReactNode }) {
  return (
    <label className={cn('flex min-h-[44px] cursor-pointer items-start gap-3 text-sm text-body', className)}>
      <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 rounded border-edge accent-[rgb(var(--brand))]" {...rest} />
      <span>{label}</span>
    </label>
  );
}

export function Select({ label, className, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-bold text-ink">
        {label}
      </label>
      <select
        id={id}
        className="min-h-[48px] w-full rounded-control border border-edge bg-surface px-3 text-[15px] text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
        {...rest}
      >
        {children}
      </select>
    </div>
  );
}
