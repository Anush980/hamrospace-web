import { describe, expect, it } from 'vitest';
import { ApiError } from '../lib/errors';
import { failureFromPayload, parseJsonBody, unwrapEnvelope } from '../lib/api/envelope';
import { buildQuery } from '../lib/query';

describe('shared API envelope', () => {
  it('unwraps success envelopes and passes through bare objects', () => {
    expect(unwrapEnvelope({ success: true, data: { id: '1' } }, 200, true)).toEqual({ id: '1' });
    expect(unwrapEnvelope({ id: '2' }, 200, true)).toEqual({ id: '2' });
  });

  it('turns error envelopes into ApiError with field errors', () => {
    const err = (() => {
      try {
        unwrapEnvelope(
          { success: false, message: 'Validation failed', code: 'VALIDATION_FAILED', errors: [{ field: 'email', message: 'required' }] },
          400,
          false,
        );
      } catch (e) {
        return e;
      }
    })();
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(400);
    expect((err as ApiError).code).toBe('VALIDATION_FAILED');
    expect((err as ApiError).fieldErrors[0]).toEqual({ field: 'email', message: 'required' });
  });

  it('handles malformed JSON and failed HTTP status safely', () => {
    expect(parseJsonBody('<html>bad gateway</html>')).toBeNull();
    const err = failureFromPayload(null, 502);
    expect(err.status).toBe(502);
    expect(err.message).toContain('Something went wrong');
  });

  it('builds query strings without empty values', () => {
    expect(buildQuery({ pageNumber: 0, keyword: '', amenities: ['a', 'b'], empty: undefined })).toBe('?pageNumber=0&amenities=a&amenities=b');
  });
});
