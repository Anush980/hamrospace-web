import { describe, expect, it } from 'vitest';
import { questionError, QUESTION_MAX, QUESTION_MIN } from '../lib/client/questions';
import { notificationHref } from '../lib/notifications';

describe('listing Q&A validation', () => {
  it('requires a real question before posting', () => {
    expect(questionError('')).toBe('Please write your question first.');
    expect(questionError('   ')).toBe('Please write your question first.');
  });

  it('enforces the 10-1000 character window on trimmed text', () => {
    expect(questionError('too short')).toBe(`Questions need at least ${QUESTION_MIN} characters.`);
    expect(questionError('  exactly ten  ')).toBeNull();
    expect(questionError('x'.repeat(QUESTION_MAX))).toBeNull();
    expect(questionError('x'.repeat(QUESTION_MAX + 1))).toBe(`Questions can be at most ${QUESTION_MAX} characters.`);
  });
});

describe('notification deep links', () => {
  it('opens the listing Q&A section for question events', () => {
    const listingId = '11111111-1111-1111-1111-111111111111';
    expect(notificationHref({ type: 'LISTING_QUESTION_ASKED', referenceType: 'LISTING', referenceId: listingId }))
      .toBe(`/listings/${listingId}#qa`);
    expect(notificationHref({ type: 'LISTING_QUESTION_REPLIED', referenceType: 'LISTING', referenceId: listingId }))
      .toBe(`/listings/${listingId}#qa`);
  });

  it('keeps the existing booking links working', () => {
    expect(notificationHref({ type: 'BOOKING_ACCEPTED', referenceType: 'BOOKING', referenceId: 'abc' }))
      .toBe('/bookings/abc');
  });

  it('returns null when there is nothing to open', () => {
    expect(notificationHref({ type: 'ANNOUNCEMENT', referenceType: null, referenceId: null })).toBeNull();
    expect(notificationHref({ type: 'LISTING_QUESTION_ASKED', referenceType: 'LISTING', referenceId: null })).toBeNull();
  });
});
