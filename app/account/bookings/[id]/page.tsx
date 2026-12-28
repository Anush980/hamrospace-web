import type { Metadata } from 'next';
import { BookingDetailView } from '@/components/booking/BookingDetailView';

export const metadata: Metadata = { title: 'Booking' };

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BookingDetailView id={id} />;
}
