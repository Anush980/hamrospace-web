import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const { toCard } = await import('../lib/server/mappers');

describe('public listing card parsing', () => {
  it('works with the trimmed public list shape and uses the backend area', () => {
    const card = toCard({
      id: 'listing-1',
      title: 'Sunny room in Patan',
      slug: 'sunny-room-in-patan',
      rent: 14500,
      pricingType: 'PER_MONTH',
      area: 'Patan, Lalitpur',
      listingType: { id: 'type-1', code: 'ROOM', name: 'Room', icon: 'bed' },
      purpose: 'FOR_RENT',
      verified: true,
      available: true,
      averageRating: 4.6,
      reviewCount: 8,
      coverImageUrl: 'https://cdn.example.com/cover.jpg',
      negotiable: true,
      specifications: [{ code: 'room_type', name: 'Room type', value: 'PRIVATE_ROOM' }],
    });

    expect(card.title).toBe('Sunny room in Patan');
    expect(card.area).toBe('Patan, Lalitpur');
    expect(card.listingTypeId).toBe('type-1');
    expect(card.listingTypeName).toBe('Room');
    expect(card.available).toBe(true);
    expect(card.verified).toBe(true);
    expect(card.rating).toBe(4.6);
    expect(card.reviewCount).toBe(8);
  });
});
