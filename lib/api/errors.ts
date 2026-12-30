import axios from "axios";

/** Field name → list of validation messages. */
export type FieldErrors = Record<string, string[]>;

export type ApiErrorKind = "http" | "network" | "timeout" | "canceled" | "unknown";

interface ApiErrorOptions {
  kind: ApiErrorKind;
  status?: number;
  code?: string;
  fieldErrors?: FieldErrors;
  details?: unknown;
  cause?: unknown;
}

/** The single error type that leaves the HTTP layer. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly code?: string;
  readonly fieldErrors?: FieldErrors;
  /** Raw `errors` payload from the API (e.g. `{ customerId }` for unverified logins). */
  readonly details?: unknown;
  readonly originalError?: unknown;

  constructor(message: string, { kind, status, code, fieldErrors, details, cause }: ApiErrorOptions) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
    this.details = details;
    this.originalError = cause;
  }

  get isUnauthorized() {
    return this.status === 401;
  }
  get isForbidden() {
    return this.status === 403;
  }
  get isNotFound() {
    return this.status === 404;
  }
  get isValidationError() {
    return this.status === 400 || this.status === 422;
  }
  get isServerError() {
    return (this.status ?? 0) >= 500;
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;

/** Accepts `{ fields: [{ path, message }] }`, `[{ field, message }]` or `{ field: string | string[] }`. */
function normalizeFieldErrors(raw: unknown): FieldErrors | undefined {
  const out: FieldErrors = {};
  const add = (field: string, message: unknown) => {
    if (typeof message === "string" && message) (out[field] ??= []).push(message);
  };
  const list = (items: unknown[]) => {
    for (const item of items) {
      if (item && typeof item === "object") {
        const i = item as Record<string, unknown>;
        add(String(i.field ?? i.path ?? "_form") || "_form", i.message);
      }
    }
  };

  if (Array.isArray(raw)) list(raw);
  else if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.fields)) list(obj.fields);
    else
      for (const [field, value] of Object.entries(obj)) {
        (Array.isArray(value) ? value : [value]).forEach((m) => add(field, m));
      }
  }
  return Object.keys(out).length ? out : undefined;
}

/** Convert anything thrown by axios / the app into an `ApiError`. Idempotent. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isCancel(error)) {
    return new ApiError("Request was cancelled.", { kind: "canceled", cause: error });
  }

  if (axios.isAxiosError(error)) {
    const { response } = error;
    if (!response) {
      const timedOut = error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";
      return new ApiError(
        timedOut ? "The request timed out. Please try again." : "We could not reach the store. Check your connection and try again.",
        { kind: timedOut ? "timeout" : "network", cause: error },
      );
    }
    const body =
      typeof response.data === "object" && response.data !== null ? (response.data as Record<string, unknown>) : {};
    const fallback =
      response.status === 429 ? "Too many attempts. Please wait a moment and try again." : "Something went wrong.";
    return new ApiError(typeof body.message === "string" && body.message ? body.message : fallback, {
      kind: "http",
      status: response.status,
      code: typeof body.code === "string" ? body.code : undefined,
      fieldErrors: normalizeFieldErrors(body.errors),
      details: body.errors,
      cause: error,
    });
  }

  return new ApiError(error instanceof Error ? error.message : "Unexpected error.", { kind: "unknown", cause: error });
}

/** UI helper: always returns a displayable message. */
export const getErrorMessage = (error: unknown, fallback = "Something went wrong.") =>
  toApiError(error).message || fallback;
