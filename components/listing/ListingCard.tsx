import Link from 'next/link';
import { Img } from '../ui/Img';
import { Stars, Tag } from '../ui/bits';
import { SaveButton } from './SaveButton';
import { PRICING_UNIT, PURPOSE_LABEL, distanceLabel, formatRs } from '@/lib/format';
import type { PublicCard } from '@/lib/types';
import { cn } from '@/lib/cn';

export function listingHref(l: Pick<PublicCard, 'id' | 'slug'>) {
  return `/listings/${l.id}/${l.slug}`;
}

export function ListingCard({ listing: l, className, priority }: { listing: PublicCard; className?: string; priority?: boolean }) {
  return (
    <article className={cn('group relative', className)}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-line">
        <Img src={l.coverImageUrl} alt={`${l.title}, ${l.listingTypeName} in ${l.area}`} priority={priority} className="transition-transform duration-300 group-hover:scale-[1.03]" />
        <span className="absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-semibold text-white">{l.listingTypeName}</span>
        <SaveButton id={l.id} title={l.title} className="absolute right-3 top-3" />
      </div>
      <div className="mt-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 text-base font-bold text-ink">
            <Link href={listingHref(l)} className="after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-card">
              {l.title}
            </Link>
          </h3>
          <Stars rating={l.rating} count={l.reviewCount} className="shrink-0" />
        </div>
        <p className="mt-0.5 line-clamp-1 text-sm text-muted">
          {l.area}
          {l.distanceKm !== undefined && <span> &middot; {distanceLabel(l.distanceKm)}</span>}
        </p>
        {(l.verified || l.purpose === 'FOR_SALE' || !l.available) && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {l.verified && <Tag tone="verified">Verified host</Tag>}
            {l.purpose === 'FOR_SALE' && <Tag>{PURPOSE_LABEL.FOR_SALE}</Tag>}
            {!l.available && <Tag tone="warn">Not available</Tag>}
          </div>
        )}
        <p className="mt-2.5 text-[15px]">
          <span className="tnum font-extrabold text-ink">{formatRs(l.rent)}</span>{' '}
          <span className="text-muted">{PRICING_UNIT[l.pricingType]}</span>
        </p>
      </div>
    </article>
  );
}
