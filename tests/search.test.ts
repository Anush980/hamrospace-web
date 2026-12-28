import { describe, expect, it } from 'vitest';
import { parseSearch, toSearchParams } from '../lib/search';
import { safeFrom } from '../lib/query';

describe('search URL state', () => {
  it('parses and serializes search state', () => {
    const s = parseSearch({ q: 'patan', type: 'ROOM', min: '5000', max: '20000', verified: '1', amenities: 'a,b', page: '2' });
    const out = toSearchParams(s);
    expect(out.get('q')).toBe('patan');
    expect(out.get('type')).toBe('ROOM');
    expect(out.get('amenities')).toBe('a,b');
    expect(out.get('page')).toBe('2');
  });

  it('drops invalid values and clamps page/radius', () => {
    const s = parseSearch({ type: 'INVALID', page: '-3', radius: '999' });
    expect(s.type).toBeUndefined();
    expect(s.page).toBe(1);
    expect(s.radius).toBe(100);
  });

  it('only accepts local redirect paths', () => {
    expect(safeFrom('/account/bookings', '/')).toBe('/account/bookings');
    expect(safeFrom('https://evil.example', '/')).toBe('/');
    expect(safeFrom('//evil.example', '/')).toBe('/');
  });
});
