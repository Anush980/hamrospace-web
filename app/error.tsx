'use client';
import { TriangleAlert } from 'lucide-react';
import { EmptyState } from '@/components/ui/bits';
import { Button } from '@/components/ui/Button';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="container-page py-24">
      <EmptyState icon={<TriangleAlert className="h-7 w-7" aria-hidden />} title="Something went wrong" action={<Button onClick={reset}>Try again</Button>}>
        We couldn’t load this page. Check your connection and try again.
      </EmptyState>
    </main>
  );
}
