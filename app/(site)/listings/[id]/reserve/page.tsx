import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getListing } from '@/lib/server/listings';
import { ReserveForm } from '@/components/booking/ReserveForm';

export const metadata: Metadata = { title: 'Request to book', robots: { index: false, follow: false } };

export default async function ReservePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const pick = (k: string) => (Array.isArray(sp[k]) ? (sp[k] as string[])[0] : (sp[k] as string | undefined));
  const l = await getListing(id);
  if (!l) notFound();
  const summary = {
    id: l.id, slug: l.slug, title: l.title, area: l.area, rent: l.rent, deposit: l.deposit, pricingType: l.pricingType,
    listingTypeName: l.listingTypeName, purpose: l.purpose, coverImageUrl: l.coverImageUrl, houseRules: l.houseRules, maxGuests: l.maxGuests,
    availableFrom: l.availableFrom, available: l.available,
  };
  return (
    <div className="container-page max-w-4xl py-8">
      <ReserveForm listing={summary} initial={{ moveIn: pick('moveIn'), guests: Number(pick('guests')) || 1, nights: Number(pick('nights')) || 1 }} />
    </div>
  );
}
