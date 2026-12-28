import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ChangePasswordForm } from '@/components/account/ChangePasswordForm';

export const metadata: Metadata = { title: 'Change password' };

export default function ChangePasswordPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/account" className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-accent hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to account
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold">Change password</h1>
        <p className="mt-1 text-muted">Choose a new password you don’t use anywhere else.</p>
      </div>
      <ChangePasswordForm />
    </div>
  );
}
