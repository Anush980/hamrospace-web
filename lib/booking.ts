import type { BookingStatus } from './types';

export type Tone = 'good' | 'wait' | 'bad';

export interface StatusMeta {
  label: string;
  tone: Tone;
  title: string;
  next: string;
}

export const STATUS: Record<BookingStatus, StatusMeta> = {
  REQUESTED: { label: 'Requested', tone: 'wait', title: 'Request sent', next: 'Waiting for the host to respond. Nothing has been charged.' },
  ACCEPTED: { label: 'Accepted', tone: 'good', title: 'The host accepted your request', next: 'Pay the booking fee to secure the place and unlock the exact address.' },
  PAID: { label: 'Paid', tone: 'good', title: 'Booking fee paid', next: 'Your address and the host’s phone number are now unlocked.' },
  PENDING: { label: 'Pending', tone: 'wait', title: 'Pending', next: 'We are waiting for an update on this booking.' },
  CONFIRMED: { label: 'Confirmed', tone: 'good', title: 'Booking confirmed', next: 'Pay the rest of the amount to the host when you check in.' },
  CHECKED_IN: { label: 'Checked in', tone: 'good', title: 'You’re checked in', next: 'Enjoy your stay. You can write a review after it ends.' },
  COMPLETED: { label: 'Completed', tone: 'good', title: 'Stay completed', next: 'Thanks for staying with HamroSpace.' },
  REJECTED: { label: 'Declined', tone: 'bad', title: 'The host declined this request', next: 'You can look for another place that suits you.' },
  EXPIRED: { label: 'Expired', tone: 'bad', title: 'This request expired', next: 'It was not accepted or paid in time. You can send a new request.' },
  CANCELLED: { label: 'Cancelled', tone: 'bad', title: 'Booking cancelled', next: 'This booking is closed.' },
  NO_SHOW: { label: 'No show', tone: 'bad', title: 'Marked as no-show', next: 'This booking is closed.' },
};

export const ACTIVE: BookingStatus[] = ['REQUESTED', 'ACCEPTED', 'PAID', 'PENDING', 'CONFIRMED', 'CHECKED_IN'];
export const UNLOCKED: BookingStatus[] = ['PAID', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED'];
