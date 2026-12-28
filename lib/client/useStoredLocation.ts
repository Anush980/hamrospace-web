'use client';
import { useCallback, useEffect, useState } from 'react';
import type { StoredLocation } from '../search';

const KEY = 'hs-location';

export function useStoredLocation() {
  const [loc, setLoc] = useState<StoredLocation | null>(null);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (v && typeof v.lat === 'number' && typeof v.lng === 'number' && typeof v.label === 'string') setLoc(v);
    } catch {}
  }, []);
  const save = useCallback((l: StoredLocation | null) => {
    setLoc(l);
    try {
      if (l) localStorage.setItem(KEY, JSON.stringify(l));
      else localStorage.removeItem(KEY);
    } catch {}
  }, []);
  return [loc, save] as const;
}
