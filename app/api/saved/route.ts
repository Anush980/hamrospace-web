import { NextResponse } from 'next/server';
import { authedRequest } from '@/lib/server/session';
import { toCard } from '@/lib/server/mappers';

/** Signed-in saved places, sanitised (the API summary includes the street address). */
export async function GET() {
  const r = await authedRequest('/v1/bookmarks', { query: { pageNumber: 0, pageSize: 50 } });
  if (!r.ok) return NextResponse.json({ items: [] }, { status: r.status || 500 });
  const content = (r.json?.data ?? r.json)?.content ?? [];
  return NextResponse.json({ items: content.map((l: any) => toCard(l)) });
}
