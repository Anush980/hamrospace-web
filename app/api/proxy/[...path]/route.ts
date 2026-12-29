import { NextResponse, type NextRequest } from 'next/server';
import { authedRequest } from '@/lib/server/session';

/**
 * Same-origin proxy for signed-in calls. The browser never sees the tokens.
 * Only the endpoints a renter needs are allowed. Listing search and detail are NOT here:
 * they return exact addresses, so they only go through server code that strips them.
 */
const ALLOWED: RegExp[] = [
  /^v1\/bookings(\/|$)/,
  /^v1\/payments(\/|$)/,
  /^v1\/reviews(\/|$)/,
  /^v1\/notifications(\/|$)/,
  /^v1\/profile(\/|$)/,
  /^v1\/bookmarks\/ids$/,
  /^v1\/bookmarks\/[0-9a-fA-F-]{36}$/,
  /^v1\/auth\/change-password$/,
  // Listing Q&A: asking, the author's edit/delete and the host's reply.
  /^v1\/listings\/[0-9a-fA-F-]{36}\/(questions|questions\/)$/,
  /^v1\/questions\/[0-9a-fA-F-]{36}(\/reply)?$/,
  // Admin moderation view.
  /^v1\/admin\/questions(\/[0-9a-fA-F-]{36}(\/reply)?)?$/,
];

const UNLOCKED = new Set(['PAID', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED']);
const HOST_BOOKING = /^v1\/bookings\/(requests|[^/]+\/(accept|reject|check-in|no-show|complete|counter-offer))/;

/** Withhold exact address, point and host contact until the booking fee is paid. */
function scrubBooking(path: string, json: any) {
  if (HOST_BOOKING.test(path)) return json;
  const scrub = (b: any) => {
    if (b && typeof b === 'object' && 'listingAddress' in b && !UNLOCKED.has(b.status)) {
      b.listingAddress = null;
      b.listingLatitude = null;
      b.listingLongitude = null;
      b.ownerName = null;
      b.ownerPhone = null;
      b.ownerWhatsapp = null;
    }
  };
  if (json?.data && !Array.isArray(json.data)) scrub(json.data);
  if (Array.isArray(json?.data?.content)) json.data.content.forEach(scrub);
  return json;
}

async function handle(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const joined = path.join('/');
  if (!ALLOWED.some((re) => re.test(joined)) || joined.includes('..')) {
    return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
  }

  const query: Record<string, unknown> = {};
  req.nextUrl.searchParams.forEach((v, k) => {
    const cur = query[k];
    query[k] = cur === undefined ? v : Array.isArray(cur) ? [...cur, v] : [cur, v];
  });

  let body: unknown = undefined;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const text = await req.text();
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        return NextResponse.json({ success: false, message: 'Invalid request' }, { status: 400 });
      }
    }
  }

  const r = await authedRequest(`/${joined}`, { method: req.method, query, body });
  const json = joined.startsWith('v1/bookings') ? scrubBooking(joined, r.json) : r.json;
  return NextResponse.json(json ?? { success: r.ok }, { status: r.status || 500, headers: { 'Cache-Control': 'no-store' } });
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
