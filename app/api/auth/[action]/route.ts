import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { apiRequest } from '@/lib/server/api';
import { authedRequest, clearSession, setSession } from '@/lib/server/session';
import { REFRESH } from '@/lib/cookies';

function fail(r: { status: number; json: any }) {
  const j = r.json ?? {};
  return NextResponse.json(
    { message: j.message || 'Something went wrong. Please try again.', errors: j.errors ?? [], code: j.code },
    { status: r.status || 500 },
  );
}

function publicUser(d: any) {
  return { fullName: d?.fullName, email: d?.email, role: d?.role, emailVerified: Boolean(d?.emailVerified) };
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ action: string }> }) {
  const { action } = await ctx.params;
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  try {
    switch (action) {
      case 'login': {
        const remember = Boolean(body.rememberMe);
        const r = await apiRequest('/v1/auth/login', {
          method: 'POST',
          body: { email: body.email, password: body.password, rememberMe: remember },
        });
        const d = r.json?.data ?? r.json;
        if (!r.ok || r.json?.success === false || !d?.accessToken) return fail(r);
        await setSession({ accessToken: d.accessToken, refreshToken: d.refreshToken }, remember);
        return NextResponse.json({ user: publicUser(d) });
      }
      case 'register': {
        const r = await apiRequest('/v1/auth/register', {
          method: 'POST',
          body: { fullName: body.fullName, email: body.email, password: body.password, termsAccepted: Boolean(body.termsAccepted) },
        });
        const d = r.json?.data ?? r.json;
        if (!r.ok || r.json?.success === false) return fail(r);
        if (d?.accessToken) await setSession({ accessToken: d.accessToken, refreshToken: d.refreshToken }, true);
        return NextResponse.json({ user: publicUser(d) });
      }
      case 'logout': {
        const jar = await cookies();
        const rt = jar.get(REFRESH)?.value;
        if (rt) {
          // Best effort. The user is signed out locally either way.
          await authedRequest('/v1/auth/logout', { method: 'POST', body: { refreshToken: rt } }).catch(() => null);
        }
        await clearSession();
        return NextResponse.json({ ok: true });
      }
      case 'verify-email': {
        const token = String(body.token ?? '').trim();
        const r = await authedRequest('/v1/auth/verify-email', { method: 'POST', query: { token } });
        if (!r.ok || r.json?.success === false) return fail(r);
        return NextResponse.json({ ok: true });
      }
      case 'resend-verification': {
        const r = await authedRequest('/v1/auth/resend-verification', { method: 'POST' });
        if (!r.ok || r.json?.success === false) return fail(r);
        return NextResponse.json({ ok: true });
      }
      case 'forgot-password': {
        const r = await apiRequest('/v1/auth/forgot-password', { method: 'POST', body: { email: body.email } });
        if (!r.ok || r.json?.success === false) return fail(r);
        return NextResponse.json({ ok: true });
      }
      case 'reset-password': {
        const r = await apiRequest('/v1/auth/reset-password', {
          method: 'POST',
          body: { email: body.email, token: body.token, newPassword: body.newPassword },
        });
        if (!r.ok || r.json?.success === false) return fail(r);
        return NextResponse.json({ ok: true });
      }
      default:
        return NextResponse.json({ message: 'Not found' }, { status: 404 });
    }
  } catch (e: any) {
    const status = e?.status ?? 500;
    return NextResponse.json({ message: e?.message || 'Something went wrong. Please try again.', errors: [] }, { status: status || 500 });
  }
}
