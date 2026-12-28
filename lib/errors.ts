export interface FieldError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  fieldErrors: FieldError[];
  constructor(status: number, message: string, code?: string, fieldErrors: FieldError[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

/** Plain-language message for the UI. Never shows stack traces or raw status codes. */
export function friendlyMessage(e: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (e instanceof ApiError) {
    if (e.status === 0) return 'No connection. Check your internet and try again.';
    if (e.status >= 500) return 'We had a problem on our side. Please try again in a moment.';
    return e.message || fallback;
  }
  return fallback;
}

export function fieldError(e: unknown, field: string): string | undefined {
  if (e instanceof ApiError) return e.fieldErrors.find((f) => f.field === field)?.message;
  return undefined;
}
