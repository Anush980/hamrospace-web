import type { Metadata } from 'next';
import QRCode from 'qrcode';
import { MapPin, Bell, CalendarDays, Wallet, Info } from 'lucide-react';
import { STORE_LINKS, SITE_URL } from '@/lib/server/config';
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

export default async function DownloadPage() {
  const svg = await QRCode.toString(`${SITE_URL}/download`, { type: 'svg', margin: 1, width: 192, color: { dark: '#222222', light: '#ffffff' } });
  const missing = [
    !STORE_LINKS.play && 'PLAY_STORE_URL',
    !STORE_LINKS.apple && 'APP_STORE_URL',
    !STORE_LINKS.apk && 'APK_URL',
  ].filter(Boolean) as string[];

  return (
    <div className="container-page py-12 lg:py-16">
      <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h1 className="text-[40px] font-extrabold leading-[48px] tracking-[-0.8px] sm:text-5xl sm:leading-[56px]">Take HamroSpace with you</h1>
          <p className="mt-4 max-w-lg text-lg leading-8">Rent homes. Shop local. Everything you do on the website works in the app too.</p>
          <StoreButtons links={STORE_LINKS} size="lg" className="mt-8" />
          {process.env.NODE_ENV !== 'production' && missing.length > 0 && (
            <Notice className="mt-6 max-w-lg" icon={<Info className="h-[18px] w-[18px]" aria-hidden />}>
              <p className="font-bold text-ink">Download links not set (shown only in development)</p>
              <p className="mt-1">Add these to <code className="rounded bg-subtle px-1">.env.local</code> and restart: {missing.join(', ')}. Empty values show “Coming soon”.</p>
            </Notice>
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
