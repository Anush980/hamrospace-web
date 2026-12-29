import { NextResponse, type NextRequest } from 'next/server';
import { apiRequest } from '@/lib/server/api';

const UUID = /^[0-9a-fA-F-]{36}$/;

/**
 * Public listing Q&A (questions + host replies). Guests can read this, so it must not
 * go through the signed-in proxy. Nothing here is private: the backend already excludes
 * soft-deleted rows and never returns addresses or contact details.
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!UUID.test(id)) {
    return NextResponse.json({ success: false, message: 'Not found' }, { status: 400 });
  }
  const pageNumber = req.nextUrl.searchParams.get('pageNumber') ?? '0';
  const pageSize = req.nextUrl.searchParams.get('pageSize') ?? '5';

  try {
    const r = await apiRequest(`/v1/listings/${id}/questions`, {
      query: { pageNumber, pageSize },
      revalidate: false,
    });
    return NextResponse.json(r.json ?? { success: r.ok }, {
      status: r.status || 500,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Questions are unavailable right now.' }, { status: 502 });
  }
}
