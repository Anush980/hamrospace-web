export type ListingPurpose = 'FOR_RENT' | 'FOR_SALE';

export interface ListingTypeInfo {
  id: string;
  code: string;
  name: string;
  icon?: string;
  allowedPurposes?: ListingPurpose[];
}

export interface ResolvedSpecification {
  code: string;
  name: string;
  value?: string | number | null;
  icon?: string;
  unit?: string;
  highlight?: boolean;
}
export type PricingType = 'PER_NIGHT' | 'PER_DAY' | 'PER_WEEK' | 'PER_MONTH' | 'PER_HALF_YEAR' | 'PER_YEAR';
export type BookingStatus =
  | 'REQUESTED' | 'ACCEPTED' | 'PAID' | 'PENDING' | 'CONFIRMED'
  | 'CHECKED_IN' | 'COMPLETED' | 'REJECTED' | 'EXPIRED' | 'CANCELLED' | 'NO_SHOW';

export interface Amenity {
  id: string;
  name: string;
  description?: string;
  iconUrl?: string;
  featured?: boolean;
  active?: boolean;
}

/** Raw API shapes (from the OpenAPI spec). Server-side only: they contain exact addresses. */
export interface RawListingSummary {
  id: string;
  title: string;
  slug?: string;
  rent: number;
  pricingType: PricingType;
  area?: string;
  purpose?: ListingPurpose;
  listingType?: Partial<ListingTypeInfo> | null;
  specifications?: ResolvedSpecification[];
  verified?: boolean;
  available?: boolean;
  averageRating?: number;
  reviewCount?: number;
  coverImageUrl?: string;
  negotiable?: boolean;
}

export interface RawListingImage {
  id?: string;
  objectKey?: string;
  publicUrl?: string;
  altText?: string;
  displayOrder?: number;
}

export interface RawListingDetail extends RawListingSummary {
  tagline?: string;
  address?: string;
  bookingMode?: 'DIRECT' | 'REQUEST';
  active?: boolean;
  description?: string;
  deposit?: number;
  latitude?: number;
  longitude?: number;
  status?: 'ACTIVE' | 'PENDING' | 'RENTED' | 'REJECTED';
  maxGuests?: number;
  bedrooms?: number;
  beds?: number;
  bathrooms?: number;
  areaSqFt?: number;
  availableFrom?: string;
  minStayMonths?: number;
  houseRules?: string[];
  images?: RawListingImage[];
  amenities?: Amenity[];
  host?: { userId?: string; email?: string; fullName?: string; profileImageUrl?: string };
}

/** Safe shapes: these are the only listing shapes that may reach the browser. No street, no coordinates. */
export interface PublicCard {
  id: string;
  slug: string;
  title: string;
  tagline?: string;
  rent: number;
  pricingType: PricingType;
  area: string;
  listingTypeId?: string;
  listingTypeName: string;
  purpose?: ListingPurpose;
  specifications?: ResolvedSpecification[];
  verified: boolean;
  available: boolean;
  rating: number;
  reviewCount: number;
  coverImageUrl: string | null;
  distanceKm?: number;
}

export interface PublicImage {
  url: string;
  alt: string;
}

export interface PublicListing extends PublicCard {
  description: string;
  deposit?: number;
  maxGuests?: number;
  bedrooms?: number;
  beds?: number;
  bathrooms?: number;
  areaSqFt?: number;
  availableFrom?: string;
  minStayMonths?: number;
  houseRules: string[];
  images: PublicImage[];
  amenities: Amenity[];
  host: { name: string; photoUrl: string | null; id?: string | null };
  /** Already-fuzzed centre. Null when the listing has no usable location. */
  approx: { lat: number; lng: number; radius: number } | null;
}

export interface PublicReview {
  id: string;
  authorName: string;
  rating: number;
  comment?: string;
  imageUrls: string[];
  createdAt?: string;
}

export type QuestionStatus = 'OPEN' | 'ANSWERED' | 'DELETED';

/** Public listing Q&A entry. Mirrors the backend QuestionResponse. */
export interface ListingQuestion {
  id: string;
  listingId: string;
  listingTitle?: string | null;
  authorId?: string | null;
  authorName?: string | null;
  questionText: string;
  replyText?: string | null;
  repliedBy?: string | null;
  repliedByName?: string | null;
  repliedAt?: string | null;
  answered: boolean;
  status: QuestionStatus;
  deletedBy?: string | null;
  deletedAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface SessionUser {
  userId?: string;
  email?: string;
  fullName?: string;
  role?: 'ADMIN' | 'USER';
  profileImageUrl?: string;
  isEmailVerified?: boolean;
  preferredLanguage?: 'ENGLISH' | 'NEPALI';
}

export interface PageResult<T> {
  items: T[];
  page: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
}

export interface BookingSummary {
  id: string;
  listingId: string;
  listingTitle: string;
  listingSlug?: string;
  pricingType: PricingType;
  totalPrice?: number;
  monthlyRent?: number;
  bookingFeeAmount?: number;
  amountDueAtCheckIn?: number;
  moveInDate?: string;
  numberOfNights?: number;
  status: BookingStatus;
  bookingFeeStatus?: string;
  bookingFeePaidAt?: string;
  paymentMethod?: string;
  createdAt?: string;
}

export interface BookingDetail extends BookingSummary {
  listingAddress?: string | null;
  listingLatitude?: number | null;
  listingLongitude?: number | null;
  ownerName?: string | null;
  ownerPhone?: string | null;
  ownerWhatsapp?: string | null;
  securityDepositAmount?: number;
  numberOfGuests?: number;
  acceptedAt?: string;
  paymentDueAt?: string;
  refundAmount?: number;
  cancellationReason?: string;
  notes?: string;
  canReview?: boolean;
  houseRulesAccepted?: boolean;
}

export type Gateway = 'KHALTI' | 'ESEWA';
