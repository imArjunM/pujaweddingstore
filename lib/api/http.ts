import type { AxiosRequestConfig } from 'axios';
import { apiClient } from './client';
import type { ApiMessageResponse, ApiSuccessResponse, MessageResult } from './types';

async function requestData<T>(config: AxiosRequestConfig): Promise<T> {
  const { data } = await apiClient.request<ApiSuccessResponse<T>>(config);
  return data.data;
}

async function requestMessage(config: AxiosRequestConfig): Promise<MessageResult> {
  const { data } = await apiClient.request<ApiMessageResponse | undefined>(config);
  return { message: data?.message ?? '' };
}

/**
 * Typed helpers that unwrap the `{ success, data }` envelope.
 * Pass `{ signal }` (from a query function) to support cancellation, and
 * `{ skipAuthRefresh: true }` for public endpoints.
 */
export const http = {
  get: <T>(url: string, config?: AxiosRequestConfig) => requestData<T>({ ...config, url, method: 'GET' }),
  post: <T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig) =>
    requestData<T>({ ...config, url, method: 'POST', data: body }),
  put: <T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig) =>
    requestData<T>({ ...config, url, method: 'PUT', data: body }),
  patch: <T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig) =>
    requestData<T>({ ...config, url, method: 'PATCH', data: body }),
  delete: <T = undefined>(url: string, config?: AxiosRequestConfig) =>
    requestData<T>({ ...config, url, method: 'DELETE' }),

  /** For endpoints that respond with `{ success, message }` only. */
  postMessage: <B = unknown>(url: string, body?: B, config?: AxiosRequestConfig) =>
    requestMessage({ ...config, url, method: 'POST', data: body }),
  deleteMessage: (url: string, config?: AxiosRequestConfig) => requestMessage({ ...config, url, method: 'DELETE' }),
};
