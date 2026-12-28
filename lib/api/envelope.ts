import { ApiError, type FieldError } from '../errors';

/** Shared response-body parsing for client and server API layers. */
export function parseJsonBody(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function failureFromPayload(json: any, status: number, fallbackMessage = 'Something went wrong. Please try again.'): ApiError {
  const errors: FieldError[] = Array.isArray(json?.errors)
    ? json.errors
        .filter((e: any) => e && typeof e === 'object')
        .map((e: any) => ({ field: String(e.field ?? ''), message: String(e.message ?? '') }))
    : [];
  const message =
    (typeof json?.message === 'string' && json.message) ||
    errors[0]?.message ||
    fallbackMessage;
  return new ApiError(status, message, typeof json?.code === 'string' ? json.code : undefined, errors);
}

/**
 * Handles both `{ success, data }` envelopes and bare success objects.
 * Throws ApiError for failed HTTP responses or `success === false`.
 */
export function unwrapEnvelope<T>(json: any, status: number, ok: boolean, fallbackMessage?: string): T {
  if (!ok || (json && typeof json === 'object' && json.success === false)) {
    throw failureFromPayload(json, status || 500, fallbackMessage);
  }
  if (json && typeof json === 'object' && 'success' in json) return json.data as T;
  return json as T;
}
