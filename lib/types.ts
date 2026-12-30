/** Shapes returned by the Puja & Wedding API (/api/v1/pujawed). */

export type CatalogSection = "puja" | "wedding" | "occasions";

export interface CategoryRef {
  id: string;
  name: string;
  slug: string;
  section: CatalogSection;
}

export interface CategorySummary extends CategoryRef {
  description: string | null;
  keywords: string;
  sortOrder: number;
  image: string | null;
  productCount: number;
}

export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  images: string[];
  category: CategoryRef | null;
  occasions: CategoryRef[];
  isFeatured: boolean;
  inStoreOnly: boolean;
  minPrice: number;
  maxPrice: number;
  compareAtPrice: number | null;
  inStock: boolean;
  lowStock: boolean;
  stockLeft: number | null;
  variantCount: number;
  defaultVariant: { id: string; name: string; inStock: boolean } | null;
}

export interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  attributes: Record<string, string>;
  price: number;
  compareAtPrice: number | null;
  inStock: boolean;
  stockLeft: number | null;
  maxQuantity: number;
  available: number;
  image: string | null;
}

export interface ProductDetail extends ProductSummary {
  variants: ProductVariant[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ProductPage {
  products: ProductSummary[];
  pagination: Pagination;
  priceRange?: { min: number; max: number };
}

export interface EventServiceSummary {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  description: string | null;
  priceNote: string | null;
  keywords: string;
  image: string | null;
  sortOrder: number;
}

export interface ArticleSummary {
  id: string;
  title: string;
  slug: string;
  dek: string;
  coverImage: string | null;
  readTimeMinutes: number;
  tags: string[];
  publishedAt: string | null;
  authorName: string;
}

export interface ArticleDetail extends ArticleSummary {
  sections: { heading: string; text: string; list: string[] }[];
  related: { label: string; href: string }[];
}

// ── Cart ──
export interface CartItemInput {
  productId: string;
  variantId?: string;
  quantity: number;
}

export type CartLineStatus = "ok" | "out_of_stock" | "insufficient_stock" | "unavailable" | "in_store_only" | string;

export interface CartLine {
  itemId: string | null;
  productId: string;
  variantId: string | null;
  slug: string;
  name: string;
  variantName: string | null;
  sku: string | null;
  image: string | null;
  unitPrice: number;
  compareAtPrice: number | null;
  quantity: number;
  lineTotal: number;
  stock: number;
  maxQuantity: number;
  status: CartLineStatus;
}

export interface Cart {
  lines: CartLine[];
  itemCount: number;
  totals: { subtotal: number; shipping: number; tax: number; discount: number; total: number; freeShippingThreshold: number; minimumOrder: number | null };
  pricing: "retail" | "wholesale";
  issues: { productId?: string; message: string }[] | string[];
  canCheckout: boolean;
  belowMinimum: boolean;
  currency?: string;
}

// ── Customer ──
export interface Customer {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  emailVerified: boolean;
  accountType?: "retail" | "wholesale";
}

export interface Address {
  _id: string;
  label: string | null;
  fullName: string;
  phone: string | null;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type AddressInput = Omit<Address, "_id" | "isDefault" | "country"> & { isDefault?: boolean; country?: string };

export interface StoreConfig {
  provider: "mock" | "stripe";
  publishableKey: string | null;
  currency: string;
  routeDeliveryStates: string[];
  cashOnDelivery?: { enabled: boolean; states: string[] | null };
  freeShippingThreshold: number;
  shippingFlatRate: number;
  paymentTimeoutMinutes: number;
}

export interface OrderItem {
  productId: string;
  variantId?: string | null;
  name: string;
  slug?: string;
  variantName?: string | null;
  image?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  statusLabel?: string;
  paymentStatus: string;
  paymentMethod: string;
  paymentMethodLabel?: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  amountPaid: number;
  balanceDue: number;
  currency: string;
  canPay: boolean;
  canCancel: boolean;
  paymentExpiresAt: string | null;
  itemCount: number;
  shippingAddress: Partial<Address> | null;
  fulfillment?: { carrier: string | null; trackingNumber: string | null; shippedAt: string | null; deliveredAt: string | null } | null;
  statusHistory?: { status: string; at: string; note?: string | null }[];
  notes?: string | null;
  cancelReason?: string | null;
  cancelledAt?: string | null;
  paidAt?: string | null;
  updatedAt?: string;
  customer?: { firstName: string; lastName: string; email: string; phone: string | null };
  createdAt: string;
}

export interface PaymentSession {
  provider: "mock" | "stripe";
  payment: { id: string; amount: number; currency: string; status: string };
  clientSecret: string | null;
  publishableKey: string | null;
  expiresAt: string | null;
}

export interface Payment {
  id: string;
  status: "pending" | "succeeded" | "failed" | string;
  failureReason?: string | null;
}

// ── Service enquiries ──
export const EVENT_TYPES = [
  ["wedding", "Wedding"], ["engagement", "Engagement"], ["mehndi", "Mehndi"], ["sangeet", "Sangeet"], ["haldi", "Haldi"],
  ["reception", "Reception"], ["puja", "Puja"], ["religious_event", "Religious event"], ["puberty_ceremony", "Puberty ceremony"],
  ["birthday", "Birthday"], ["other", "Something else"],
] as const;
export type EventType = (typeof EVENT_TYPES)[number][0];

export const ENQUIRY_STATUS_LABEL: Record<string, string> = {
  new: "Received", contacted: "In conversation", quote_sent: "Quotation sent", booked: "Booked", completed: "Completed", cancelled: "Cancelled",
};

export interface Enquiry {
  id: string;
  enquiryNumber: string;
  status: string;
  eventType: string;
  eventDate: string | null;
  guests: number | null;
  venue?: { name?: string | null; city?: string | null; state?: string | null } | null;
  budget?: string | null;
  message?: string | null;
  services: { title: string }[];
  updates?: { body: string; at: string; name?: string }[];
  quote?: { amount: number; details: string | null; sentAt: string | null } | null;
  payments?: { amount: number; mode: string; receivedAt: string }[];
  billing?: { quoted: number | null; paid: number; balance: number | null };
  history?: { status: string; at: string }[];
  contact?: { name: string; email: string; phone: string };
  source?: string;
  createdAt: string;
  updatedAt?: string;
}
