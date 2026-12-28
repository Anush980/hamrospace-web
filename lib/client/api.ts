import { ApiError } from '../errors';
import { buildQuery } from '../query';

async function parse<T>(res: Response): Promise<T> {
  let json: any = null;
  const text = await res.text();
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }
  if (!res.ok || (json && typeof json === 'object' && json.success === false)) {
    throw new ApiError(res.status, json?.message || 'Something went wrong. Please try again.', json?.code, Array.isArray(json?.errors) ? json.errors : []);
  }
  if (json && typeof json === 'object' && 'success' in json) return json.data as T;
  return json as T;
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
