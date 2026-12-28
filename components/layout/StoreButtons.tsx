'use client';
import { useEffect, useState } from 'react';
import { Download, Smartphone, Tablet } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface StoreLinks {
  play: string;
  apple: string;
  apk: string;
}

type Platform = 'android' | 'ios' | 'desktop';

/**
 * Download buttons. Links come from the environment (PLAY_STORE_URL, APP_STORE_URL, APK_URL).
 * When a link is not set the button is disabled and says "Coming soon": nothing is invented.
 */
export function StoreButtons({ links, className, size = 'md' }: { links: StoreLinks; className?: string; size?: 'md' | 'lg' }) {
  const [platform, setPlatform] = useState<Platform>('desktop');
  useEffect(() => {
    const ua = navigator.userAgent;
    setPlatform(/android/i.test(ua) ? 'android' : /iphone|ipad|ipod/i.test(ua) ? 'ios' : 'desktop');
  }, []);

  const items = [
    { key: 'play', label: 'Google Play', icon: Smartphone, href: links.play },
    { key: 'apple', label: 'App Store', icon: Tablet, href: links.apple },
    { key: 'apk', label: 'Direct download (APK)', icon: Download, href: links.apk },
  ];
  const order = platform === 'ios' ? ['apple', 'play', 'apk'] : ['play', 'apk', 'apple'];
  items.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));

  const base = cn(
    'inline-flex items-center gap-3 rounded-btn border px-4 text-left',
    size === 'lg' ? 'min-h-[60px]' : 'min-h-[48px]',
  );

  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      {items.map(({ key, label, icon: Icon, href }) =>
        href ? (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            data-event="app_download_click"
            data-store={key}
            className={cn(base, 'border-ink bg-ink text-canvas hover:opacity-90')}
          >
            <Icon className="h-6 w-6 shrink-0" aria-hidden />
            <span className="leading-tight">
              <span className="block text-[11px] font-medium opacity-80">{key === 'apk' ? 'Android' : 'Get it on'}</span>
              <span className="block text-[15px] font-bold">{label}</span>
            </span>
          </a>
        ) : (
          <span key={key} aria-disabled="true" className={cn(base, 'cursor-not-allowed border-line bg-subtle text-muted')}>
            <Icon className="h-6 w-6 shrink-0" aria-hidden />
            <span className="leading-tight">
              <span className="block text-[11px] font-medium">Coming soon</span>
              <span className="block text-[15px] font-bold">{label}</span>
            </span>
          </span>
        ),
      )}
    </div>
  );
}
