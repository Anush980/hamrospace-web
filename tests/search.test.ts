import { describe, expect, it } from 'vitest';
import { parseSearch, toSearchParams } from '../lib/search';
import { safeFrom } from '../lib/query';
import { DEFAULT_CENTRE } from '../lib/search';

describe('search URL state', () => {
  const TYPE_ID = '11111111-2222-3333-4444-555555555555';

  it('parses and serializes search state', () => {
    const s = parseSearch({ q: 'patan', type: TYPE_ID, purpose: 'FOR_RENT', min: '5000', max: '20000', verified: '1', amenities: 'a,b', page: '2' });
    const out = toSearchParams(s);
    expect(out.get('q')).toBe('patan');
    expect(out.get('type')).toBe(TYPE_ID);
    expect(out.get('purpose')).toBe('FOR_RENT');
    expect(out.get('amenities')).toBe('a,b');
    expect(out.get('page')).toBe('2');
  });

  it('drops invalid values and clamps page/radius', () => {
    const s = parseSearch({ type: 'INVALID', purpose: 'NOPE', page: '-3', radius: '999' });
    expect(s.type).toBeUndefined();
    expect(s.purpose).toBeUndefined();
    expect(s.page).toBe(1);
    expect(s.radius).toBe(100);
  });

  it('falls back to Kathmandu when no location is available', () => {
    expect(DEFAULT_CENTRE).toEqual({ label: 'Kathmandu', lat: 27.7172, lng: 85.324 });
  });

  it('only accepts local redirect paths', () => {
    expect(safeFrom('/account/bookings', '/')).toBe('/account/bookings');
    expect(safeFrom('https://evil.example', '/')).toBe('/');
    expect(safeFrom('//evil.example', '/')).toBe('/');
  });
});
