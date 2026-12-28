import type { Metadata } from 'next';
import QRCode from 'qrcode';
import { Download, MapPin, Bell, CalendarDays, Wallet, Info, ShieldCheck, Smartphone } from 'lucide-react';
import { STORE_LINKS, SITE_URL } from '@/lib/server/config';
import { getCurrentAppRelease } from '@/lib/server/appReleases';
import { StoreButtons } from '@/components/layout/StoreButtons';
import { LogoMark } from '@/components/layout/Logo';
import { Notice } from '@/components/ui/bits';

export const metadata: Metadata = {
  title: 'Download the HamroSpace app',
  description: 'Search nearby, send booking requests and follow your booking from your phone.',
  alternates: { canonical: '/download' },
};

const FEATURES = [
  { icon: MapPin, title: 'Search near you', text: 'Pick a place, set a distance and see what is close.' },
  { icon: CalendarDays, title: 'Request in a few taps', text: 'Send a booking request and follow its status.' },
  { icon: Wallet, title: 'Pay with Khalti or eSewa', text: 'Pay the booking fee once the host accepts.' },
  { icon: Bell, title: 'Booking updates', text: 'See when a host accepts, so you can pay in time.' },
];

const INSTALL_STEPS = [
  'Download the APK on your Android phone.',
  'If Android asks, allow installing apps from this browser for this one install.',
  'Open the downloaded file and tap Install.',
  'Open HamroSpace and sign in with your account.',
];

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '-';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[i]}`;
}

function formatReleaseDate(iso?: string | null) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d);
}

export default async function DownloadPage() {
  const svg = await QRCode.toString(`${SITE_URL}/download`, { type: 'svg', margin: 1, width: 192, color: { dark: '#222222', light: '#ffffff' } });
  const lookup = await getCurrentAppRelease();
  const release = lookup.release;
  const fallbackApk = !release && !lookup.everPublished ? STORE_LINKS.apk : '';
  const apkUrl = release?.downloadUrl ?? fallbackApk;
  const links = { ...STORE_LINKS, apk: apkUrl };
  const missing = [
    !STORE_LINKS.play && 'PLAY_STORE_URL',
    !STORE_LINKS.apple && 'APP_STORE_URL',
    !apkUrl && 'a published APK release',
  ].filter(Boolean) as string[];

  return (
    <div className="container-page py-12 lg:py-16">
      <div className="grid items-start gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h1 className="text-[40px] font-extrabold leading-[48px] tracking-[-0.8px] sm:text-5xl sm:leading-[56px]">Take HamroSpace with you</h1>
          <p className="mt-4 max-w-lg text-lg leading-8">Rent homes. Shop local. Everything you do on the website works in the app too.</p>
          <StoreButtons links={links} size="lg" className="mt-8" />
          {process.env.NODE_ENV !== 'production' && missing.length > 0 && (
            <Notice className="mt-6 max-w-lg" icon={<Info className="h-[18px] w-[18px]" aria-hidden />}>
              <p className="font-bold text-ink">Download links not set (shown only in development)</p>
              <p className="mt-1">Add these to <code className="rounded bg-subtle px-1">.env.local</code> and restart: {missing.join(', ')}. Empty values show “Coming soon”.</p>
            </Notice>
          )}

          {release ? (
            <section className="mt-8 rounded-card border border-line bg-surface p-5 shadow-card" aria-labelledby="release-h">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-accent">Android release</p>
                  <h2 id="release-h" className="mt-1 text-2xl font-extrabold tracking-tight">Version {release.versionName}</h2>
                  <p className="mt-1 text-sm text-muted">
                    Version code {release.versionCode} · {formatBytes(release.fileSizeBytes)} · {formatReleaseDate(release.publishedAt)}
                  </p>
                </div>
                {release.downloadUrl && (
                  <a href={release.downloadUrl} className="inline-flex min-h-[44px] items-center gap-2 rounded-btn bg-brand px-4 text-sm font-bold text-white hover:bg-brand-hover">
                    <Download className="h-4 w-4" aria-hidden /> Download APK
                  </a>
                )}
              </div>
              {release.releaseNotes && (
                <div className="mt-4 border-t border-line pt-4">
                  <h3 className="text-sm font-bold text-ink">What’s new</h3>
                  <p className="mt-1.5 whitespace-pre-line text-[15px] leading-6 text-body">{release.releaseNotes}</p>
                </div>
              )}
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-subtle p-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-ink">SHA-256 checksum</p>
                  <code className="mt-0.5 block break-all font-mono text-[11px] leading-4 text-muted">{release.sha256}</code>
                </div>
              </div>
            </section>
          ) : (
            <Notice className="mt-8 max-w-lg" icon={<Smartphone className="h-[18px] w-[18px]" aria-hidden />}>
              <p className="font-bold text-ink">
                {lookup.available ? 'No Android release is available right now' : 'Android download is not available right now'}
              </p>
              <p className="mt-1">
                {lookup.everPublished
                  ? 'The APK was unpublished. Check back later or use Google Play when it becomes available.'
                  : 'No APK has been published yet. Check back soon for the first Android release.'}
              </p>
            </Notice>
          )}

          {apkUrl && (
            <section className="mt-8 max-w-lg" aria-labelledby="install-h">
              <h2 id="install-h" className="text-lg font-bold">How to install the Android app</h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] leading-6 text-body">
                {INSTALL_STEPS.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </section>
          )}

          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3">
                <Icon className="mt-0.5 h-6 w-6 shrink-0 text-accent" aria-hidden />
                <div><h2 className="text-base font-bold">{title}</h2><p className="mt-0.5 text-[15px]">{text}</p></div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col items-center gap-8 sm:flex-row sm:justify-center lg:flex-col">
          <div className="w-[220px] rounded-[36px] border-[6px] border-ink bg-brand p-6 pb-9 pt-12 text-center text-white shadow-pop" aria-hidden>
            <LogoMark className="mx-auto h-16 w-auto" />
            <p className="mt-5 text-xl font-extrabold">HamroSpace</p>
            <p className="mt-1 text-xs font-semibold opacity-90">Rent homes. Shop local.</p>
          </div>
          <div className="rounded-card border border-line bg-white p-4 text-center">
            <div className="mx-auto h-48 w-48" role="img" aria-label="QR code that opens this download page" dangerouslySetInnerHTML={{ __html: svg }} />
            <p className="mt-2 text-sm font-semibold text-[#222]">Scan with your phone</p>
          </div>
        </div>
      </div>
    </div>
  );
}
