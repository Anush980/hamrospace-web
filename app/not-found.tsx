import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { EmptyState } from '@/components/ui/bits';
import { ButtonLink } from '@/components/ui/Button';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="container-page py-16">
        <EmptyState icon={<Compass className="h-7 w-7" aria-hidden />} title="We couldn’t find that page" action={<ButtonLink href="/search">Search places</ButtonLink>}>
          The link may be old, or the place is no longer available.
        </EmptyState>
      </main>
      <Footer />
    </>
  );
}
