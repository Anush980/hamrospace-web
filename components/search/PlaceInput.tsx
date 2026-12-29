'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { LocateFixed, MapPin, Search } from 'lucide-react';
import { DEFAULT_CENTRE, QUICK_PLACES, type StoredLocation } from '@/lib/search';
import { cn } from '@/lib/cn';

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: { name?: string; street?: string; district?: string; city?: string; county?: string; state?: string; osm_id?: number };
}

function label(p: PhotonFeature['properties']): string {
  const parts = [p.name || p.street, p.district || p.city || p.county, p.state].filter(Boolean) as string[];
  return parts.filter((x, i) => parts.indexOf(x) === i).join(', ');
}

/**
 * Place search with Photon (free, OpenStreetMap). Debounced 450 ms, minimum 3 characters,
 * restricted to a Nepal bounding box and biased to Kathmandu.
 */
export function PlaceInput({
  onSelect, initial = '', placeholder = 'Where do you want to live?', showQuick = true, autoFocus,
}: {
  onSelect: (l: StoredLocation) => void;
  initial?: string;
  placeholder?: string;
  showQuick?: boolean;
  autoFocus?: boolean;
}) {
  const id = useId();
  const [text, setText] = useState(initial);
  const [results, setResults] = useState<StoredLocation[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const skip = useRef(false);

  useEffect(() => setText(initial), [initial]);

  useEffect(() => {
    if (skip.current) {
      skip.current = false;
      return;
    }
    const q = text.trim();
    if (q.length < 3) {
      setResults([]);
      return;
    }
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      setBusy(true);
      try {
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=8&lang=en&lat=27.7172&lon=85.324&bbox=80.0,26.3,88.2,30.5`;
        const res = await fetch(url, { signal: ctl.signal });
        const json = await res.json();
        const list: StoredLocation[] = (json.features as PhotonFeature[]).map((f) => ({
          label: label(f.properties),
          lat: f.geometry.coordinates[1],
          lng: f.geometry.coordinates[0],
        })).filter((r) => r.label);
        setResults(list);
        setOpen(true);
        setActive(-1);
      } catch {
        /* aborted or offline: keep typing */
      } finally {
        setBusy(false);
      }
    }, 450);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [text]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  function choose(l: StoredLocation) {
    skip.current = true;
    setText(l.label);
    setOpen(false);
    setResults([]);
    onSelect(l);
  }

  function applyGpsFallback(message: string) {
    setGpsError(message);
    choose(DEFAULT_CENTRE);
  }

  function useGps() {
    setGpsError(null);
    if (!navigator.geolocation) {
      return applyGpsFallback('Your browser can’t share your location. Using Kathmandu by default.');
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        let name = 'My location';
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=14`);
          const j = await r.json();
          name = j.address?.suburb || j.address?.neighbourhood || j.address?.city || j.address?.town || (j.display_name ?? '').split(',')[0] || name;
        } catch {}
        setBusy(false);
        choose({ label: name, lat, lng });
      },
      () => {
        setBusy(false);
        applyGpsFallback('We couldn’t get your location. Using Kathmandu by default.');
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  }

  function onKey(e: React.KeyboardEvent) {
    if (!open || !results.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % results.length); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a <= 0 ? results.length - 1 : a - 1)); }
    if (e.key === 'Enter' && active >= 0) { e.preventDefault(); choose(results[active]); }
    if (e.key === 'Escape') setOpen(false);
  }

  return (
    <div ref={box} className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          id={id}
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-label="Search for a place"
          autoComplete="off"
          autoFocus={autoFocus}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          onKeyDown={onKey}
          placeholder={placeholder}
          className="min-h-[48px] w-full rounded-control border border-edge bg-surface pl-11 pr-3.5 text-[15px] text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
        />
      </div>

      {open && results.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="absolute z-30 mt-1.5 max-h-72 w-full overflow-auto rounded-control border border-line bg-surface py-1 shadow-pop">
          {results.map((r, i) => (
            <li key={`${r.lat},${r.lng},${i}`} role="option" aria-selected={i === active}>
              <button type="button" onClick={() => choose(r)} className={cn('flex min-h-[44px] w-full items-center gap-3 px-3.5 text-left text-sm text-ink hover:bg-subtle', i === active && 'bg-subtle')}>
                <MapPin className="h-4 w-4 shrink-0 text-muted" aria-hidden /> <span className="line-clamp-2">{r.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <button type="button" onClick={useGps} className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-edge px-3.5 text-sm font-bold text-ink hover:bg-subtle">
          <LocateFixed className="h-4 w-4 text-accent" aria-hidden /> Use my location
        </button>
        {busy && <span className="text-sm text-muted" role="status">Looking…</span>}
      </div>
      {gpsError && <p role="alert" className="mt-2 text-sm font-medium text-danger">{gpsError}</p>}

      {showQuick && (
        <div className="mt-3">
          <p className="mb-2 text-[13px] font-bold text-ink">Popular places</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_PLACES.map((p) => (
              <button key={p.label} type="button" onClick={() => choose(p)} className="min-h-[36px] rounded-full border border-edge px-3.5 text-sm font-semibold text-ink hover:border-accent hover:bg-brand-soft">
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
