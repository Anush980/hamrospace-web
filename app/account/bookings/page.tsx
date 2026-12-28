import type { Metadata } from 'next';
import { BookingsList } from '@/components/booking/BookingsList';

export const metadata: Metadata = { title: 'Your bookings' };

export default function BookingsPage() {
  return <BookingsList />;
}
