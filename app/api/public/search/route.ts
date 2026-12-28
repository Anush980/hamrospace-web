import { NextResponse, type NextRequest } from 'next/server';
import { parseSearch } from '@/lib/search';
import { searchListings } from '@/lib/server/listings';

export async function GET(req: NextRequest) {
  const sp: Record<string, string> = {};
  req.nextUrl.searchParams.forEach((v, k) => (sp[k] = v));
  const size = Math.min(Math.max(Number(sp.pageSize) || 10, 1), 24);
  try {
    const res = await searchListings(parseSearch(sp), size);
    return NextResponse.json(res);
  } catch {
    return NextResponse.json({ items: [], page: 1, totalElements: 0, totalPages: 0, hasNext: false }, { status: 502 });
  }
}
