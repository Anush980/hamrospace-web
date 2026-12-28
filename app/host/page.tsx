import type { Metadata } from 'next';
import { Smartphone } from 'lucide-react';
import { EmptyState } from '@/components/ui/bits';
import { ButtonLink } from '@/components/ui/Button';

export const metadata: Metadata = { title: 'Host area' };

export default function HostPage() {
  return (
    <EmptyState icon={<Smartphone className="h-7 w-7" aria-hidden />} title="Listing from the website is coming soon" action={<ButtonLink href="/download">Get the app</ButtonLink>}>
      You can add and manage your places in the HamroSpace app today. The website host tools are the next piece we’re building.
    </EmptyState>
  );
}
