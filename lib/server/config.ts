import 'server-only';

export const API_BASE = (process.env.API_BASE_URL ?? 'http://localhost:8080/api').replace(/\/+$/, '');
/** API host without the /api suffix. Relative image URLs resolve against this. */
export const API_ORIGIN = API_BASE.replace(/\/api$/, '');
export const SITE_URL = (process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

/** App download links come from the environment. Empty means "not published yet". */
export const STORE_LINKS = {
  play: process.env.PLAY_STORE_URL?.trim() || '',
  apple: process.env.APP_STORE_URL?.trim() || '',
  apk: process.env.APK_URL?.trim() || '',
};
