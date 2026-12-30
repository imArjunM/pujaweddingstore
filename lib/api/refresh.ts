import axios from 'axios';
import { apiConfig, REFRESH_ENDPOINT } from './config';
import { emitAuthFailure } from './session-events';

/**
 * Bare axios instance used ONLY for refreshing. It has no interceptors, so a
 * failing refresh can never trigger another refresh (no infinite loops).
 */
const refreshClient = axios.create({
  baseURL: apiConfig.baseURL,
  timeout: apiConfig.timeoutMs,
  withCredentials: true,
});

const LOCK_NAME = 'pujawed-store:session-refresh';

/**
 * Refresh tokens rotate on the server, so two tabs refreshing at the same time
 * could race. The Web Locks API serialises refreshes across tabs; the second
 * tab then simply sends the already-rotated cookie.
 */
function withCrossTabLock<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request(LOCK_NAME, task) as Promise<T>;
  }
  return task();
}

const isAuthRejection = (error: unknown) =>
  axios.isAxiosError(error) && (error.response?.status === 401 || error.response?.status === 403);

let inFlight: Promise<void> | null = null;

/**
 * Rotate the session cookies. Single-flight: concurrent 401s share one request.
 * Resolves when new cookies are set; rejects if the session is over.
 * Only a real auth rejection (401/403) signals "logged out" — a network blip doesn't.
 */
export function refreshSession(): Promise<void> {
  inFlight ??= withCrossTabLock(async () => {
    await refreshClient.post(REFRESH_ENDPOINT);
  })
    .catch((error: unknown) => {
      if (isAuthRejection(error)) emitAuthFailure('refresh-failed');
      throw error;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}
