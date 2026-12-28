/** Read the `exp` claim (seconds since epoch) without verifying. Edge and Node safe. */
export function jwtExp(token: string): number | null {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
    const json = JSON.parse(atob(b64));
    return typeof json.exp === 'number' ? json.exp : null;
  } catch {
    return null;
  }
}
