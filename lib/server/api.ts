import 'server-only';
import { API_BASE } from './config';
import { ApiError } from '../errors';
import { parseJsonBody, unwrapEnvelope } from '../api/envelope';
import { buildQuery } from '../query';

export interface RawResult {
  status: number;
  ok: boolean;
  json: any;
}

interface Options {
  method?: string;
  query?: Record<string, unknown>;
  body?: unknown;
  token?: string | null;
  /** seconds for ISR caching of GET requests; false = never cache */
  revalidate?: number | false;
}

export async function apiRequest(path: string, o: Options = {}): Promise<RawResult> {
  const method = o.method ?? 'GET';
  const url = `${API_BASE}${path}${buildQuery(o.query)}`;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (o.body !== undefined) headers['Content-Type'] = 'application/json';
  if (o.token) headers.Authorization = `Bearer ${o.token}`;

  const init: RequestInit & { next?: { revalidate: number } } = {
    method,
    headers,
    body: o.body !== undefined ? JSON.stringify(o.body) : undefined,
  };
  if (method !== 'GET' || o.token || o.revalidate === false) init.cache = 'no-store';
  else if (typeof o.revalidate === 'number') init.next = { revalidate: o.revalidate };

  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new ApiError(0, 'No connection. Check your internet and try again.', 'NETWORK');
  }
  const text = await res.text();
  return { status: res.status, ok: res.ok, json: parseJsonBody(text) };
}

/** Envelope handling: `{success, data}` is unwrapped; a bare object is returned as is. */
export function unwrap<T>(r: RawResult): T {
  return unwrapEnvelope<T>(r.json, r.status, r.ok);
}

export async function apiGet<T>(path: string, query?: Record<string, unknown>, revalidate: number | false = 300): Promise<T> {
  return unwrap<T>(await apiRequest(path, { query, revalidate }));
}
