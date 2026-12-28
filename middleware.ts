import { NextResponse, type NextRequest } from 'next/server';
import { ACCESS, REFRESH, REMEMBER, accessOptions, refreshOptions } from '@/lib/cookies';

const API = (process.env.API_BASE_URL ?? 'http://localhost:8080/api').replace(/\/+$/, '');

function toLogin(req: NextRequest) {
  const url = req.nextUrl.clone();
  const from = req.nextUrl.pathname + req.nextUrl.search;
  url.pathname = '/login';
  url.search = `?from=${encodeURIComponent(from)}`;
  const res = NextResponse.redirect(url);
  return res;
}

/** Guards signed-in pages. Refreshes an expired access token before the page renders. */
export async function middleware(req: NextRequest) {
  const at = req.cookies.get(ACCESS)?.value;
  if (at) return NextResponse.next();

  const rt = req.cookies.get(REFRESH)?.value;
  if (!rt) return toLogin(req);

  try {
    const r = await fetch(`${API}/v1/auth/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refreshToken: rt }),
      cache: 'no-store',
    });
    const json = await r.json().catch(() => null);
    const d = json?.data ?? json;
    if (!r.ok || !d?.accessToken) {
      const res = toLogin(req);
      res.cookies.delete(ACCESS);
      res.cookies.delete(REFRESH);
      res.cookies.delete(REMEMBER);
      return res;
    }
    const remember = req.cookies.get(REMEMBER)?.value === '1';
    req.cookies.set(ACCESS, d.accessToken);
    const res = NextResponse.next({ request: { headers: req.headers } });
    res.cookies.set(ACCESS, d.accessToken, accessOptions(d.accessToken));
    if (d.refreshToken) res.cookies.set(REFRESH, d.refreshToken, refreshOptions(remember));
    return res;
  } catch {
    // API unreachable: let the page load; its own requests will show a friendly error.
    return NextResponse.next();
  }
}

export const config = {
  matcher: ['/account/:path*', '/bookings/:path*', '/host/:path*', '/listings/:id/reserve'],
};
