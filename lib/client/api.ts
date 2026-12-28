import { ApiError } from '../errors';
import { parseJsonBody, unwrapEnvelope } from '../api/envelope';
import { buildQuery } from '../query';

async function parse<T>(res: Response): Promise<T> {
  return unwrapEnvelope<T>(parseJsonBody(await res.text()), res.status, res.ok);
}

async function send(url: string, init: RequestInit) {
  try {
    return await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', Accept: 'application/json' } });
  } catch {
    throw new ApiError(0, 'No connection. Check your internet and try again.', 'NETWORK');
  }
}

/** Signed-in API call through the same-origin proxy. On 401 the user is sent to log in and brought back. */
export async function api<T = unknown>(
  path: string,
  opts: { method?: string; query?: Record<string, unknown>; body?: unknown } = {},
): Promise<T> {
  const res = await send(`/api/proxy/${path.replace(/^\//, '')}${buildQuery(opts.query)}`, {
    method: opts.method ?? 'GET',
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  if (res.status === 401 && typeof window !== 'undefined') {
    const from = window.location.pathname + window.location.search;
    window.location.assign(`/login?from=${encodeURIComponent(from)}`);
  }
  return parse<T>(res);
}

/** Auth actions (login, register, verify...) via our route handlers. */
export async function authCall<T = unknown>(action: string, body?: unknown): Promise<T> {
  const res = await send(`/api/auth/${action}`, { method: 'POST', body: JSON.stringify(body ?? {}) });
  return parse<T>(res);
}

export async function getJson<T>(url: string): Promise<T> {
  const res = await send(url, { method: 'GET' });
  return parse<T>(res);
}
