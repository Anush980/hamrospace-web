import { notFound, permanentRedirect } from 'next/navigation';
import { getListing } from '@/lib/server/listings';

export const revalidate = 300;

export default async function ListingRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const l = await getListing(id);
  if (!l) notFound();
  permanentRedirect(`/listings/${l.id}/${l.slug}`);
}
