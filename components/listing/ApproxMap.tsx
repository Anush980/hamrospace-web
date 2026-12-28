'use client';
import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import { MAP_KEY } from '@/lib/env';

/** Approximate area only: a circle, no pin, no street. Centre is already fuzzed on the server. */
export default function ApproxMap({ lat, lng, radius, label }: { lat: number; lng: number; radius: number; label: string }) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import('leaflet').Map | null = null;
    let cancelled = false;
    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !el.current) return;
      const dark = document.documentElement.classList.contains('dark');
      map = L.map(el.current, { scrollWheelZoom: false, attributionControl: true }).setView([lat, lng], 14);
      if (MAP_KEY) {
        const style = dark ? 'dark_all' : 'voyager';
        L.tileLayer(`https://basemaps.cartocdn.com/rastertiles/${style}/{z}/{x}/{y}{r}.png?key=${MAP_KEY}`, {
          maxZoom: 20,
          attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        }).addTo(map);
      } else {
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);
      }
      const circle = L.circle([lat, lng], { radius, color: '#C8102E', weight: 2, opacity: 0.6, fillColor: '#C8102E', fillOpacity: 0.08 }).addTo(map);
      map.fitBounds(circle.getBounds(), { padding: [28, 28] });
    })();
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [lat, lng, radius]);

  return <div ref={el} role="img" aria-label={`Approximate area map for ${label}`} className="h-[320px] w-full overflow-hidden rounded-card border border-line" />;
}
