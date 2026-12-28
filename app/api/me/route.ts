import { NextResponse } from 'next/server';
import { authedRequest, hasSessionCookies } from '@/lib/server/session';

export async function GET() {
  if (!(await hasSessionCookies())) return NextResponse.json({ user: null });
  try {
    const r = await authedRequest('/v1/profile/me/summary');
    if (!r.ok) return NextResponse.json({ user: null });
    return NextResponse.json({ user: r.json?.data ?? r.json });
  } catch {
    return NextResponse.json({ user: null });
  }
}
