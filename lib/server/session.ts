import 'server-only';
import { cookies } from 'next/headers';
import { ACCESS, REFRESH, REMEMBER, accessOptions, refreshOptions } from '../cookies';
import { apiRequest, type RawResult } from './api';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export async function setSession(t: Tokens, remember: boolean) {
  const jar = await cookies();
  jar.set(ACCESS, t.accessToken, accessOptions(t.accessToken));
  jar.set(REFRESH, t.refreshToken, refreshOptions(remember));
  jar.set(REMEMBER, remember ? '1' : '0', refreshOptions(remember));
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(ACCESS);
  jar.delete(REFRESH);
  jar.delete(REMEMBER);
}

export async function hasSessionCookies(): Promise<boolean> {
  const jar = await cookies();
  return Boolean(jar.get(ACCESS) || jar.get(REFRESH));
}

// One refresh in flight per refresh token, so parallel requests do not race.
const inflight = new Map<string, Promise<Tokens | null>>();

export function refreshTokens(refreshToken: string): Promise<Tokens | null> {
  let p = inflight.get(refreshToken);
  if (!p) {
    p = (async () => {
      try {
        const r = await apiRequest('/v1/auth/refresh-token', { method: 'POST', body: { refreshToken } });
        const data = r.json?.data ?? r.json;
        if (!r.ok || !data?.accessToken || !data?.refreshToken) return null;
        return { accessToken: data.accessToken, refreshToken: data.refreshToken } as Tokens;
      } catch {
        return null;
      } finally {
        setTimeout(() => inflight.delete(refreshToken), 5000);
      }
    })();
    inflight.set(refreshToken, p);
  }
  return p;
}

interface AuthedOptions {
  method?: string;
  query?: Record<string, unknown>;
  body?: unknown;
}

/**
 * Call the API as the signed-in user. Refreshes once on 401 and retries once.
 * Only use inside route handlers (it writes cookies).
 */
export async function authedRequest(path: string, o: AuthedOptions = {}): Promise<RawResult> {
  const jar = await cookies();
  let at = jar.get(ACCESS)?.value ?? null;
  const rt = jar.get(REFRESH)?.value ?? null;
  const remember = jar.get(REMEMBER)?.value === '1';

  const renew = async (): Promise<string | null> => {
    if (!rt) return null;
    const t = await refreshTokens(rt);
    if (!t) {
      await clearSession();
      return null;
    }
    await setSession(t, remember);
    return t.accessToken;
  };

  if (!at) at = await renew();
  if (!at) {
    return { status: 401, ok: false, json: { success: false, message: 'Please log in to continue.', code: 'UNAUTHENTICATED' } };
  }
  let res = await apiRequest(path, { ...o, token: at });
  if (res.status === 401) {
    const next = await renew();
    if (next) res = await apiRequest(path, { ...o, token: next });
  }
  return res;
}
