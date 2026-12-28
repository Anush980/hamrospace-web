import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchX, WifiOff, X } from 'lucide-react';
import { getAmenities, getListingTypes, searchListings } from '@/lib/server/listings';
import { hasFilters, parseSearch, toSearchParams, type SearchState } from '@/lib/search';
import { ListingCard } from '@/components/listing/ListingCard';
import { FilterBar } from '@/components/search/FilterBar';
import { Pagination } from '@/components/search/Pagination';
import { EmptyState } from '@/components/ui/bits';
import { ButtonLink } from '@/components/ui/Button';
import { PURPOSE_LABEL, formatRs } from '@/lib/format';
import { friendlyMessage } from '@/lib/errors';
import type { PageResult, PublicCard } from '@/lib/types';

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const state = parseSearch(await searchParams);
  return {
    title: 'Search places to rent in Nepal',
    description: 'Find rooms, flats, apartments, houses and shops near the place you choose, with a clear price up front.',
    alternates: { canonical: '/search' },
    openGraph: { title: 'Search places to rent in Nepal', description: 'Find rooms, flats, apartments, houses and shops near the place you choose, with a clear price up front.' },
    // Filtered URLs are for people, not for search engines.
    robots: hasFilters(state) ? { index: false, follow: true } : undefined,
  };
}

export default async function SearchPage({ searchParams }: { searchParams: SP }) {
  const state = parseSearch(await searchParams);
  let result: PageResult<PublicCard> | null = null;
  let errorText: string | null = null;
  try {
    result = await searchListings(state);
  } catch (e) {
    errorText = friendlyMessage(e);
  }
  const [amenities, listingTypes] = await Promise.all([getAmenities(), getListingTypes()]);

  const hasPoint = state.lat !== undefined;
  const chips: { key: string; label: string; next: Partial<SearchState> }[] = [];
  if (state.type) {
    const typeName = listingTypes.find((t) => t.id === state.type)?.name ?? 'Property type';
    chips.push({ key: 'type', label: typeName, next: { type: undefined } });
  }
  if (state.purpose) chips.push({ key: 'purpose', label: PURPOSE_LABEL[state.purpose], next: { purpose: undefined } });
  if (state.min !== undefined || state.max !== undefined)
    chips.push({
      key: 'budget',
      label: state.min !== undefined && state.max !== undefined ? `${formatRs(state.min)} to ${formatRs(state.max)}` : state.min !== undefined ? `From ${formatRs(state.min)}` : `Up to ${formatRs(state.max)}`,
      next: { min: undefined, max: undefined },
    });
  if (state.verified) chips.push({ key: 'verified', label: 'Verified hosts', next: { verified: false } });
  state.amenities.forEach((id) => {
    const a = amenities.find((x) => x.id === id);
    chips.push({ key: `a-${id}`, label: a?.name ?? 'Amenity', next: { amenities: state.amenities.filter((x) => x !== id) } });
  });
  const hrefWithout = (next: Partial<SearchState>) => {
    const qs = toSearchParams({ ...state, ...next, page: 1 }).toString();
    return `/search${qs ? `?${qs}` : ''}`;
  };
  const clearAllHref = hasPoint ? hrefWithout({ type: undefined, purpose: undefined, min: undefined, max: undefined, verified: false, amenities: [] }) : '/search';

  const total = result?.totalElements ?? 0;
  const heading = hasPoint
    ? `${total} ${total === 1 ? 'place' : 'places'} within ${state.radius} km${state.q ? ` of ${state.q}` : ''}`
    : state.q
      ? `${total} ${total === 1 ? 'place' : 'places'} for “${state.q}”`
      : `${total} ${total === 1 ? 'place' : 'places'} to rent`;

  return (
    <div className="container-page py-6">
      <h1 className="sr-only">Search places to rent</h1>
      <div className="sticky top-16 z-20 -mx-4 border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <FilterBar state={state} amenities={amenities} listingTypes={listingTypes} activeCount={chips.length} />
      </div>

      <div className="mt-6">
        {chips.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
            {chips.map((c) => (
              <Link key={c.key} href={hrefWithout(c.next)} aria-label={`Remove filter: ${c.label}`} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-accent bg-brand-soft px-3.5 text-sm font-semibold text-brand-softink">
                {c.label} <X className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ))}
            <Link href={clearAllHref} className="min-h-[36px] px-2 text-sm font-bold text-accent hover:underline">Clear all</Link>
          </div>
        )}

        {errorText ? (
          <EmptyState icon={<WifiOff className="h-7 w-7" aria-hidden />} title="Could not load places" action={<ButtonLink href={hrefWithout({})}>Try again</ButtonLink>}>
            {errorText}
          </EmptyState>
        ) : result && result.items.length === 0 ? (
          <EmptyState icon={<SearchX className="h-7 w-7" aria-hidden />} title={hasPoint ? `No places within ${state.radius} km` : 'No places found'} action={<ButtonLink href={clearAllHref} variant="secondary">Clear filters</ButtonLink>}>
            Try a bigger radius, another spot or fewer filters.
          </EmptyState>
        ) : result ? (
          <>
            <p className="mb-5 text-lg font-bold text-ink" aria-live="polite">{heading}</p>
            <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {result.items.map((l, i) => (
                <li key={l.id}><ListingCard listing={l} priority={i < 4} /></li>
              ))}
            </ul>
            <Pagination state={state} totalPages={result.totalPages} />
          </>
        ) : null}
      </div>
    </div>
  );
}
