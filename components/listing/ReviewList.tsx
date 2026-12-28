import { Avatar, StarRow } from '../ui/bits';
import { formatDate } from '@/lib/format';
import type { PublicReview } from '@/lib/types';

function ReviewItem({ r }: { r: PublicReview }) {
  return (
    <li className="py-5">
      <div className="flex items-center gap-3">
        <Avatar name={r.authorName} size={40} />
        <div>
          <p className="text-sm font-bold text-ink">{r.authorName}</p>
          <p className="text-xs text-muted">{formatDate(r.createdAt)}</p>
        </div>
      </div>
      <div className="mt-3"><StarRow value={r.rating} /></div>
      {r.comment && <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-body">{r.comment}</p>}
      {r.imageUrls.length > 0 && (
        <div className="mt-3 flex gap-2">
          {r.imageUrls.slice(0, 3).map((u) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={u} src={u} alt="Photo from this guest’s stay" loading="lazy" className="h-[72px] w-[72px] rounded-control object-cover" />
          ))}
        </div>
      )}
    </li>
  );
}

export function ReviewList({ reviews }: { reviews: PublicReview[] }) {
  const first = reviews.slice(0, 3);
  const rest = reviews.slice(3);
  return (
    <div>
      <ul className="divide-y divide-line">{first.map((r) => <ReviewItem key={r.id} r={r} />)}</ul>
      {rest.length > 0 && (
        <details className="group">
          <summary className="inline-flex min-h-[44px] cursor-pointer list-none items-center rounded-btn border border-ink px-5 text-sm font-bold text-ink hover:bg-subtle group-open:hidden dark:border-edge">
            See all {reviews.length} reviews
          </summary>
          <ul className="divide-y divide-line border-t border-line">{rest.map((r) => <ReviewItem key={r.id} r={r} />)}</ul>
        </details>
      )}
    </div>
  );
}
