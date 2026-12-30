import type { FieldErrors } from './errors';

/** Every successful backend response: `{ success: true, data?, message? }`. */
export interface ApiSuccessResponse<T = undefined> {
  success: true;
  data: T;
  message?: string;
}

/** Message-only success response (e.g. forgot-password, reset-password). */
export interface ApiMessageResponse {
  success: true;
  message: string;
}

/** Shape of an error body produced by the backend's AppError handler. */
export interface ApiErrorBody {
  success: false;
  message: string;
  /** Machine readable code from the backend's ERROR_CODES. */
  code?: string;
  /** Validation details (array of { field, message } or a field → messages map). */
  errors?: unknown;
}

/** Result of endpoints that only return a message. */
export interface MessageResult {
  message: string;
}

export type { FieldErrors };

declare module 'axios' {
  export interface AxiosRequestConfig {
    /**
     * Opt out of the automatic "401 → refresh → retry" flow.
     * Use for public auth endpoints (login, forgot/reset password, logout).
     */
    skipAuthRefresh?: boolean;
    /** Internal: set once a request has been retried after a refresh. */
    _retry?: boolean;
  }
}
