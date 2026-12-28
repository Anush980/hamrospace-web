import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PayReturn } from '@/components/booking/PayReturn';

export const metadata: Metadata = { title: 'Payment', robots: { index: false, follow: false } };

export default async function PayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <Header />
      <main id="main" className="container-page max-w-xl py-16">
        <PayReturn bookingId={id} />
      </main>
      <Footer />
    </>
  );
}
