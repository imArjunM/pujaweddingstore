/**
 * Browser-facing API root. In production the storefront and API share one domain
 * behind the proxy, so this is usually the relative path "/api/v1/pujawed".
 */
export const publicBaseURL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api/v1/pujawed").replace(/\/$/, "");

/**
 * Server components and route handlers run inside the container, where a relative
 * "/api/..." has no host. API_INTERNAL_URL (e.g. http://backend:5000/api/v1/pujawed)
 * points straight at the API service.
 */
export function serverBaseURL(): string {
  const internal = process.env.API_INTERNAL_URL;
  if (internal) return internal.replace(/\/$/, "");
  if (publicBaseURL.startsWith("/")) return `http://localhost:5000${publicBaseURL}`;
  return publicBaseURL;
}

export const apiConfig = {
  baseURL: typeof window === "undefined" ? serverBaseURL() : publicBaseURL,
  timeoutMs: Number(process.env.NEXT_PUBLIC_API_TIMEOUT_MS ?? 15_000),
} as const;

/** Customer session refresh (relative to baseURL). */
export const REFRESH_ENDPOINT = "/auth/refresh";

/** The storefront prices in Canadian dollars. */
export const STORE_CURRENCY = "cad";
