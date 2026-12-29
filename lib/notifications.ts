/** Notification shapes and deep-link rules shared by the bell and its tests. */

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  referenceType?: string | null;
  referenceId?: string | null;
  read: boolean;
  createdAt?: string | null;
}

/** Where a notification should take the user. Q&A events open the listing's Q&A section. */
export function notificationHref(n: Pick<AppNotification, 'type' | 'referenceType' | 'referenceId'>): string | null {
  if (n.type === 'LISTING_QUESTION_ASKED' || n.type === 'LISTING_QUESTION_REPLIED') {
    return n.referenceId ? `/listings/${n.referenceId}#qa` : null;
  }
  if (n.referenceType === 'LISTING' && n.referenceId) return `/listings/${n.referenceId}`;
  if (n.referenceType === 'BOOKING' && n.referenceId) return `/bookings/${n.referenceId}`;
  return null;
}
