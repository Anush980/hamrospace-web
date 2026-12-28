import { Tag } from '../ui/bits';
import { STATUS } from '@/lib/booking';
import type { BookingStatus } from '@/lib/types';

export function StatusBadge({ status }: { status: BookingStatus }) {
  const m = STATUS[status] ?? STATUS.PENDING;
  return <Tag tone={m.tone === 'good' ? 'verified' : m.tone === 'bad' ? 'bad' : 'neutral'}>{m.label}</Tag>;
}
