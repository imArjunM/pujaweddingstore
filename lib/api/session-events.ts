/**
 * Decouples the HTTP layer from the app (router, caches). When the session
 * can no longer be refreshed the interceptor calls `emitAuthFailure()`;
 * the app registers what should happen in `app/bootstrap.ts`.
 */
export type AuthFailureReason = 'refresh-failed';
type Handler = (reason: AuthFailureReason) => void;

let handler: Handler | null = null;

/** Register the handler. Returns an unsubscribe function. */
export function setAuthFailureHandler(next: Handler) {
  handler = next;
  return () => {
    if (handler === next) handler = null;
  };
}

export const emitAuthFailure = (reason: AuthFailureReason = 'refresh-failed') => handler?.(reason);
