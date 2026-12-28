import { jwtExp } from './jwt';

export const ACCESS = 'hs_at';
export const REFRESH = 'hs_rt';
export const REMEMBER = 'hs_rem';

const base = {
  httpOnly: true,
  sameSite: 'lax' as const,
  path: '/',
  secure: process.env.NODE_ENV === 'production',
};

export function accessOptions(token: string) {
  const exp = jwtExp(token);
  const now = Math.floor(Date.now() / 1000);
  const maxAge = exp ? Math.max(30, exp - now - 10) : 900;
  return { ...base, maxAge };
}

export function refreshOptions(remember: boolean) {
  return remember ? { ...base, maxAge: 60 * 60 * 24 * 30 } : { ...base };
}
