import axios, { type AxiosInstance } from "axios";
import { STORE_CURRENCY } from "./config";
import { toApiError } from "./errors";
import { refreshSession } from "./refresh";

/**
 * Cookie-based token flow:
 *
 *   request ─▶ 401 ─▶ refreshSession() (single-flight) ─▶ retry original once
 *                          │
 *                          └─ refresh rejected ─▶ emitAuthFailure() ─▶ reject
 *
 * Every other failure is normalised into an `ApiError`.
 */
export function attachInterceptors(client: AxiosInstance) {
  client.interceptors.request.use((config) => {
    config.headers.set("X-Currency", STORE_CURRENCY);
    return config;
  });
  client.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (!axios.isAxiosError(error) || !error.config) throw toApiError(error);
      const original = error.config;
      const shouldRefresh = error.response?.status === 401 && !original.skipAuthRefresh && !original._retry;
      if (!shouldRefresh) throw toApiError(error);
      original._retry = true;
      try {
        await refreshSession();
      } catch {
        throw toApiError(error);
      }
      return client(original);
    },
  );
}
