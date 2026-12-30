import axios from "axios";
import { apiConfig } from "./config";
import { attachInterceptors } from "./interceptors";

/** The shared axios instance for the browser. Prefer `http` (./http.ts) over using this directly. */
export const apiClient = axios.create({
  baseURL: apiConfig.baseURL,
  timeout: apiConfig.timeoutMs,
  withCredentials: true, // httpOnly session cookies
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

attachInterceptors(apiClient);
