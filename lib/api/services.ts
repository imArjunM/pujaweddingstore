import { http } from "./http";
import type {
  Address,
  AddressInput,
  Cart,
  CartItemInput,
  Customer,
  Enquiry,
  Order,
  Pagination,
  Payment,
  PaymentSession,
  ProductPage,
  StoreConfig,
} from "@/lib/types";

/** Public endpoints never trigger a session refresh. */
const PUBLIC = { skipAuthRefresh: true } as const;
const enc = encodeURIComponent;

export const storeApi = {
  products: (params: Record<string, string | number | boolean | undefined>, signal?: AbortSignal) =>
    http.get<ProductPage>("/store/products", { ...PUBLIC, params, signal }),
  quote: (items: CartItemInput[]) => http.post<{ cart: Cart }>("/store/cart/quote", { items }, PUBLIC).then((r) => r.cart),
  config: () => http.get<StoreConfig>("/payments/config", PUBLIC),
};

export const authApi = {
  me: () => http.get<{ user: Customer }>("/auth/me").then((r) => r.user),
  login: (body: { email: string; password: string }) => http.post<{ user: Customer }>("/auth/login", body, PUBLIC).then((r) => r.user),
  register: (body: { email: string; password: string; firstName: string; lastName: string; phone?: string }) =>
    http.post<{ customerId: string; email: string }>("/auth/register", body, PUBLIC),
  verifyEmail: (body: { customerId: string; otp: string }) => http.post<{ user: Customer }>("/auth/verify-otp", body, PUBLIC).then((r) => r.user),
  resendVerification: (email: string) => http.post<{ customerId?: string }>("/auth/resend-verification", { email }, PUBLIC),
  logout: () => http.postMessage("/auth/logout", undefined, PUBLIC),
  forgotPassword: (email: string) => http.postMessage("/auth/forgot-password", { email }, PUBLIC),
  verifyResetCode: (body: { email: string; otp: string }) =>
    http.post<{ resetToken: string; resetSecret: string }>("/auth/verify-password-otp", body, PUBLIC),
  resetPassword: (body: { resetToken: string; resetSecret: string; newPassword: string }) => http.postMessage("/auth/reset-password", body, PUBLIC),
  setupSend: (email: string) => http.postMessage("/auth/account-setup/send", { email }, PUBLIC),
  setupVerify: (body: { email: string; otp: string }) =>
    http.post<{ setupToken: string; setupSecret: string }>("/auth/account-setup/verify", body, PUBLIC),
  setupComplete: (body: { setupToken: string; setupSecret: string; password: string }) =>
    http.post<{ user: Customer }>("/auth/account-setup/complete", body, PUBLIC).then((r) => r.user),
  updateProfile: (body: { firstName?: string; lastName?: string; phone?: string | null }) =>
    http.patch<{ user: Customer }>("/auth/me", body).then((r) => r.user),
  changePassword: (body: { currentPassword: string; newPassword: string }) => http.postMessage("/auth/change-password", body),
};

export const cartApi = {
  get: () => http.get<{ cart: Cart }>("/cart").then((r) => r.cart),
  add: (item: CartItemInput) => http.post<{ cart: Cart }>("/cart/items", item).then((r) => r.cart),
  setQuantity: (itemId: string, quantity: number) => http.patch<{ cart: Cart }>(`/cart/items/${enc(itemId)}`, { quantity }).then((r) => r.cart),
  remove: (itemId: string) => http.delete<{ cart: Cart }>(`/cart/items/${enc(itemId)}`).then((r) => r.cart),
  clear: () => http.delete<{ cart: Cart }>("/cart").then((r) => r.cart),
  merge: (items: CartItemInput[]) => http.post<{ cart: Cart }>("/cart/merge", { items }).then((r) => r.cart),
};

export const addressApi = {
  list: () => http.get<{ addresses: Address[] }>("/addresses").then((r) => r.addresses),
  create: (body: AddressInput) => http.post<{ address: Address; addresses: Address[] }>("/addresses", body),
  update: (id: string, body: Partial<AddressInput>) => http.patch<{ address: Address; addresses: Address[] }>(`/addresses/${enc(id)}`, body),
  remove: (id: string) => http.delete<{ addresses: Address[] }>(`/addresses/${enc(id)}`).then((r) => r.addresses),
};

export const orderApi = {
  place: (body: { addressId?: string; paymentMethod: "card" | "cash_on_delivery"; notes?: string }, idempotencyKey: string) =>
    http.post<{ order: Order }>("/orders", body, { headers: { "Idempotency-Key": idempotencyKey } }).then((r) => r.order),
  list: (params: { page?: number; limit?: number }) => http.get<{ orders: Order[]; pagination: Pagination }>("/orders", { params }),
  get: (orderNumber: string) => http.get<{ order: Order }>(`/orders/${enc(orderNumber)}`).then((r) => r.order),
  cancel: (orderNumber: string, reason?: string) => http.post<{ order: Order }>(`/orders/${enc(orderNumber)}/cancel`, { reason }).then((r) => r.order),
};

export const paymentApi = {
  session: (orderNumber: string) => http.post<PaymentSession>("/payments/session", { orderNumber }),
  mockConfirm: (paymentId: string, card: { number: string; expMonth: number; expYear: number; cvc: string }) =>
    http.post<{ payment: Payment }>(`/payments/${enc(paymentId)}/mock-confirm`, card).then((r) => r.payment),
  status: (paymentId: string) => http.get<{ payment: Payment }>(`/payments/${enc(paymentId)}`).then((r) => r.payment),
};

export interface EnquiryInput {
  name: string;
  email: string;
  phone: string;
  serviceIds: string[];
  otherServices?: string;
  eventType: string;
  eventDate?: string;
  guests?: number | null;
  venueName?: string;
  city?: string;
  state?: string;
  budget?: string;
  message?: string;
}

export const enquiryApi = {
  submit: (body: EnquiryInput) => http.post<{ enquiry: Enquiry }>("/service-enquiries", body),
  mine: () => http.get<{ enquiries: Enquiry[] }>("/service-enquiries/mine").then((r) => r.enquiries),
  get: (number: string) => http.get<{ enquiry: Enquiry }>(`/service-enquiries/mine/${enc(number)}`).then((r) => r.enquiry),
  cancel: (number: string) => http.post<{ enquiry: Enquiry }>(`/service-enquiries/mine/${enc(number)}/cancel`).then((r) => r.enquiry),
};

export const supportApi = {
  contact: (body: { name: string; email: string; phone?: string; topic: string; subject: string; message: string; orderNumber?: string }) =>
    http.postMessage("/support/tickets", body, PUBLIC),
};
