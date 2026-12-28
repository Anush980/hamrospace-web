'use client';
import { TriangleAlert } from 'lucide-react';
import { EmptyState } from '@/components/ui/bits';
import { Button } from '@/components/ui/Button';

export default function HomeServicesError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-md rounded-card border border-line bg-surface shadow-card">
        <EmptyState
          icon={<TriangleAlert className="h-7 w-7" aria-hidden />}
          title="Could not load home services"
          action={<Button onClick={reset}>Try again</Button>}
        >
          Check your connection and try again.
        </EmptyState>
      </div>
    </div>
  );
}
