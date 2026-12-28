import type { Metadata } from 'next';
import { SavedList } from '@/components/account/SavedList';

export const metadata: Metadata = { title: 'Saved places', robots: { index: false, follow: false } };

export default function SavedPage() {
  return (
    <div className="container-page py-8">
      <h1 className="text-[28px] font-extrabold tracking-tight">Saved places</h1>
      <SavedList />
    </div>
  );
}
