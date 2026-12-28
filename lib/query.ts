/** Flatten filter objects into plain query params. Arrays repeat the key. Empty values are skipped. */
export function buildQuery(params?: Record<string, unknown>): string {
  if (!params) return '';
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    if (Array.isArray(v)) {
      v.filter((x) => x !== undefined && x !== null && x !== '').forEach((x) => sp.append(k, String(x)));
      continue;
    }
    sp.append(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

/** Only allow same-site relative paths for ?from= return URLs. */
export function safeFrom(from: string | null | undefined, fallback = '/'): string {
  if (!from) return fallback;
  if (!from.startsWith('/') || from.startsWith('//') || from.includes('\\')) return fallback;
  return from;
}
