import type { Metadata } from 'next';
import { AdminQuestions } from '@/components/admin/AdminQuestions';

export const metadata: Metadata = { title: 'Moderate questions', robots: { index: false, follow: false } };

export default function AdminQuestionsPage() {
  return (
    <div className="container-page py-8">
      <h1 className="text-[28px] font-extrabold tracking-tight">Listing questions</h1>
      <p className="mt-1 text-sm text-muted">Browse every question and host reply, including removed ones, and moderate them.</p>
      <AdminQuestions />
    </div>
  );
}
