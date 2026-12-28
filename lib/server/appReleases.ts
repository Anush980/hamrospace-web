import 'server-only';
import { apiGet } from './api';

export interface CurrentAppRelease {
  id: string;
  versionName: string;
  versionCode: number;
  releaseNotes: string | null;
  fileSizeBytes: number;
  sha256: string;
  publishedAt: string;
  downloadUrl: string | null;
}

export interface AppReleaseLookup {
  release: CurrentAppRelease | null;
  everPublished: boolean;
  /** false when the API could not be reached, so the page can stay friendly. */
  available: boolean;
}

export async function getCurrentAppRelease(): Promise<AppReleaseLookup> {
  try {
    const data = await apiGet<{ release: CurrentAppRelease | null; everPublished: boolean }>(
      '/v1/app-releases/current',
      undefined,
      60,
      3000,
    );
    return {
      release: data?.release ?? null,
      everPublished: Boolean(data?.everPublished),
      available: true,
    };
  } catch {
    return { release: null, everPublished: true, available: false };
  }
}
