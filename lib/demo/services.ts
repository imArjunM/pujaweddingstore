/**
 * Prototype stand-in for lib/api/services.ts. Same functions and shapes, answered in the
 * browser: accounts, bag, addresses, orders, payments and enquiries are kept in localStorage,
 * so the whole shopping flow works with no API, database or payment provider.
 * next.config.ts points "@/lib/api/services" here when NEXT_PUBLIC_DEMO_MODE=1.
 */
import { ApiError, type FieldErrors } from "@/lib/api/errors";
import type {
  Address,
  AddressInput,
  Cart,
  CartItemInput,
  CartLine,
  Customer,
  Enquiry,
  Order,
  Pagination,
  Payment,
  PaymentSession,
  ProductPage,
  StoreConfig,
} from "@/lib/types";
import { products, RULES, services } from "./data";
import { queryProducts } from "./query";

import { DEMO_CODE, DEMO_LOGIN } from "./flag";

// ── Storage ──
type User = Customer & { password: string };
type StoredOrder = Order & { customerId: string };
type StoredPayment = Payment & { orderNumber: string; amount: number };
type StoredEnquiry = Enquiry & { email: string };
interface DB {
  version: 1;
  users: User[];
  session: string | null;
  carts: Record<string, CartItemInput[]>;
  addresses: Record<string, Address[]>;
  orders: StoredOrder[];
  payments: StoredPayment[];
  enquiries: StoredEnquiry[];
  seq: { order: number; enquiry: number; id: number };
}

const KEY = "pws-demo-db.v1";
const now = () => new Date().toISOString();
const daysAgo = (d: number, h = 10) => {
  const t = new Date();
  t.setDate(t.getDate() - d);
  t.setHours(h, 15, 0, 0);
  return t.toISOString();
};
const daysAhead = (d: number) => daysAgo(-d);
const round = (n: number) => Math.round(n * 100) / 100;

function seed(): DB {
  const id = "cus-demo";
  const address: Address = { _id: "adr-demo-1", label: "Home", fullName: "Priya Sharma", phone: "+1 647 555 0142", line1: "24 Castlemore Ave", line2: null, city: "Brampton", state: "ON", postalCode: "L6P 1Z7", country: "CA", isDefault: true };
  const line = (slug: string, qty: number, v = 0) => {
    const p = products.find((x) => x.slug === slug)!;
    const variant = p.variants[v];
    return { productId: p.id, variantId: variant.id, name: p.name, slug: p.slug, variantName: p.variants.length > 1 ? variant.name : null, image: p.images[0] ?? null, unitPrice: variant.price, quantity: qty, lineTotal: round(variant.price * qty) };
  };
  const order = (n: number, items: ReturnType<typeof line>[], status: string, placed: number, extra: Partial<StoredOrder> = {}): StoredOrder => {
    const subtotal = round(items.reduce((s, i) => s + i.lineTotal, 0));
    const shipping = subtotal >= RULES.freeShippingThreshold ? 0 : RULES.shippingFlat;
    const tax = round((subtotal + shipping) * RULES.taxRate);
    const total = round(subtotal + shipping + tax);
    return {
      id: `ord-${n}`, customerId: id, orderNumber: `PW-${100000 + n}`, status, paymentStatus: "paid", paymentMethod: "card", items, itemCount: items.reduce((s, i) => s + i.quantity, 0),
      subtotal, shipping, tax, discount: 0, total, amountPaid: total, balanceDue: 0, currency: "cad", canPay: false, canCancel: false, paymentExpiresAt: null,
      shippingAddress: address, createdAt: daysAgo(placed), statusHistory: [{ status: "confirmed", at: daysAgo(placed) }], ...extra,
    };
  };
  const orders = [
    order(12, [line("diwali-puja-kit", 1), line("brass-diya-set", 2), line("marigold-garland", 4)], "delivered", 58, {
      fulfillment: { carrier: "Canada Post", trackingNumber: "7023 4410 2291 8835", shippedAt: daysAgo(56), deliveredAt: daysAgo(54) },
      statusHistory: [{ status: "confirmed", at: daysAgo(58) }, { status: "shipped", at: daysAgo(56), note: "Canada Post" }, { status: "delivered", at: daysAgo(54) }],
    }),
    order(27, [line("ganesh-murti-brass", 1, 1), line("pooja-thali-set-brass", 1)], "shipped", 4, {
      fulfillment: { carrier: "Canada Post", trackingNumber: "7023 4410 2291 9402", shippedAt: daysAgo(2), deliveredAt: null },
      statusHistory: [{ status: "confirmed", at: daysAgo(4) }, { status: "packed", at: daysAgo(3) }, { status: "shipped", at: daysAgo(2), note: "Canada Post" }],
    }),
  ];
  const enquiries: StoredEnquiry[] = [
    {
      id: "enq-7", enquiryNumber: "EV-2026-0007", email: DEMO_LOGIN.email, status: "quote_sent", eventType: "wedding", eventDate: daysAhead(120), guests: 280,
      venue: { name: "Chandni Banquet Hall", city: "Brampton", state: "ON" }, budget: "$8,000–10,000", message: "Red and gold mandap with marigold strings, and a floral entrance for the baraat.",
      services: [{ title: "Mandap Decoration" }, { title: "Floral Decoration" }, { title: "Stage Decoration" }],
      updates: [
        { body: "Thank you, Priya! We loved the photos you shared. Could you confirm whether the ceremony is indoors?", at: daysAgo(9), name: "Raman" },
        { body: "Quotation sent — it includes the carved mandap, four pillars of marigold and rose, entrance arch and stage backdrop. We can walk you through it in store.", at: daysAgo(6), name: "Raman" },
      ],
      quote: { amount: 8650, details: "Carved wooden mandap with drapes — $3,900\nFresh marigold & rose pillars (4) — $1,600\nEntrance arch and baraat walkway — $1,450\nStage backdrop for reception — $1,700\nSet-up and removal included.", sentAt: daysAgo(6) },
      billing: { quoted: 8650, paid: 0, balance: 8650 }, payments: [],
      history: [{ status: "new", at: daysAgo(11) }, { status: "contacted", at: daysAgo(9) }, { status: "quote_sent", at: daysAgo(6) }], createdAt: daysAgo(11),
    },
    {
      id: "enq-3", enquiryNumber: "EV-2026-0003", email: DEMO_LOGIN.email, status: "booked", eventType: "puja", eventDate: daysAhead(18), guests: 60,
      venue: { name: "Home", city: "Brampton", state: "ON" }, budget: null, message: "Griha pravesh puja with havan for about 60 guests.",
      services: [{ title: "Religious Events" }, { title: "Home Decoration" }],
      updates: [{ body: "Booked for the morning muhurat. Panditji will arrive at 8:30 am; we'll bring the havan kund and samagri.", at: daysAgo(20), name: "Raman" }],
      quote: { amount: 1250, details: "Griha pravesh puja and havan, samagri, entrance toran and marigold decoration.", sentAt: daysAgo(24) },
      billing: { quoted: 1250, paid: 400, balance: 850 }, payments: [{ amount: 400, mode: "upi", receivedAt: daysAgo(21) }],
      history: [{ status: "new", at: daysAgo(27) }, { status: "quote_sent", at: daysAgo(24) }, { status: "booked", at: daysAgo(21) }], createdAt: daysAgo(27),
    },
  ];
  return {
    version: 1,
    users: [{ id, email: DEMO_LOGIN.email, password: DEMO_LOGIN.password, firstName: "Priya", lastName: "Sharma", phone: "+1 647 555 0142", emailVerified: true, accountType: "retail" }],
    session: null,
    carts: {},
    addresses: { [id]: [address] },
    orders,
    payments: [],
    enquiries,
    seq: { order: 41, enquiry: 12, id: 100 },
  };
}

let memory: DB | null = null;
function load(): DB {
  if (memory) return memory;
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(KEY) : null;
    memory = raw ? (JSON.parse(raw) as DB) : seed();
  } catch {
    memory = seed();
  }
  return memory;
}
function save() {
  try {
    if (memory) window.localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // private mode: the prototype still works for this visit
  }
}
/** Start the prototype again from the sample data (used by the prototype banner). */
export function resetDemo() {
  memory = seed();
  save();
}

const wait = (ms = 220) => new Promise((r) => setTimeout(r, ms));
async function run<T>(task: (db: DB) => T, ms?: number): Promise<T> {
  await wait(ms);
  const db = load();
  const out = task(db);
  save();
  return structuredClone(out);
}
const nextId = (db: DB, prefix: string) => `${prefix}-${++db.seq.id}`;

function fail(status: number, message: string, extra: { code?: string; fieldErrors?: FieldErrors; details?: unknown } = {}): never {
  throw new ApiError(message, { kind: "http", status, ...extra });
}
function invalid(fields: Record<string, string | false | undefined>): void {
  const fe: FieldErrors = {};
  for (const [k, v] of Object.entries(fields)) if (v) fe[k] = [v];
  if (Object.keys(fe).length) fail(422, "Please check the highlighted fields.", { code: "VALIDATION_ERROR", fieldErrors: fe });
}
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTAL = /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z] ?\d[ABCEGHJ-NPRSTV-Z]\d$/i;
const weakPassword = (p: string) => (p.length < 8 || !/[a-z]/i.test(p) || !/\d/.test(p) ? "At least 8 characters, including a letter and a number." : undefined);

function me(db: DB): User {
  const u = db.users.find((x) => x.id === db.session);
  if (!u) fail(401, "Please sign in.", { code: "UNAUTHORIZED" });
  return u;
}
const publicUser = ({ password: _p, ...u }: User): Customer => u;

// ── Pricing ──
function priceCart(items: CartItemInput[]): Cart {
  const lines: CartLine[] = [];
  for (const item of items) {
    const p = products.find((x) => x.id === item.productId);
    if (!p) continue;
    const v = p.variants.find((x) => x.id === item.variantId) ?? p.variants[0];
    const status = p.inStoreOnly ? "in_store_only" : !v.inStock ? "out_of_stock" : item.quantity > v.available ? "insufficient_stock" : "ok";
    lines.push({
      itemId: `${p.id}:${v.id}`, productId: p.id, variantId: v.id, slug: p.slug, name: p.name, variantName: p.variants.length > 1 ? v.name : null, sku: v.sku,
      image: p.images[0] ?? null, unitPrice: v.price, compareAtPrice: v.compareAtPrice, quantity: item.quantity, lineTotal: round(v.price * item.quantity),
      stock: v.available, maxQuantity: Math.max(1, v.maxQuantity), status,
    });
  }
  const subtotal = round(lines.reduce((s, l) => s + l.lineTotal, 0));
  const shipping = !lines.length || subtotal >= RULES.freeShippingThreshold ? 0 : RULES.shippingFlat;
  const tax = round((subtotal + shipping) * RULES.taxRate);
  const issues = lines.filter((l) => l.status !== "ok").map((l) => ({ productId: l.productId, message: `${l.name}: ${l.status === "in_store_only" ? "sold in store only" : l.status === "out_of_stock" ? "out of stock" : `only ${l.stock} available`}.` }));
  return {
    lines,
    itemCount: lines.reduce((s, l) => s + l.quantity, 0),
    totals: { subtotal, shipping, tax, discount: 0, total: round(subtotal + shipping + tax), freeShippingThreshold: RULES.freeShippingThreshold, minimumOrder: null },
    pricing: "retail",
    issues,
    canCheckout: lines.length > 0 && issues.length === 0,
    belowMinimum: false,
    currency: "cad",
  };
}
function addItem(list: CartItemInput[], item: CartItemInput) {
  const p = products.find((x) => x.id === item.productId);
  if (!p) fail(404, "That item is no longer available.");
  const variantId = item.variantId ?? p.variants[0].id;
  const v = p.variants.find((x) => x.id === variantId)!;
  if (p.inStoreOnly) fail(409, `${p.name} is sold in store only. Visit us in Brampton or call to reserve it.`);
  if (!v.inStock) fail(409, `${p.name} is out of stock.`);
  const existing = list.find((i) => i.productId === p.id && (i.variantId ?? p.variants[0].id) === variantId);
  const qty = (existing?.quantity ?? 0) + item.quantity;
  if (qty > v.available) fail(409, `Only ${v.available} of ${p.name} available.`);
  if (existing) existing.quantity = qty;
  else list.push({ productId: p.id, variantId, quantity: item.quantity });
}
const cartOf = (db: DB) => (db.carts[me(db).id] ??= []);

// ── Public API (same shape as lib/api/services.ts) ──
export const storeApi = {
  products: (params: Record<string, string | number | boolean | undefined>, _signal?: AbortSignal) => run(() => queryProducts(params) as ProductPage, 160),
  quote: (items: CartItemInput[]) => run(() => priceCart(items), 120),
  config: () =>
    run((): StoreConfig => ({
      provider: "mock", publishableKey: null, currency: "cad", routeDeliveryStates: ["ON"], cashOnDelivery: { enabled: true, states: RULES.codProvinces },
      freeShippingThreshold: RULES.freeShippingThreshold, shippingFlatRate: RULES.shippingFlat, paymentTimeoutMinutes: RULES.paymentTimeoutMinutes,
    })),
};

export const authApi = {
  me: () => run((db) => publicUser(me(db)), 80),
  login: (body: { email: string; password: string }) =>
    run((db) => {
      const u = db.users.find((x) => x.email.toLowerCase() === body.email.trim().toLowerCase());
      if (!u || u.password !== body.password) fail(401, "Email or password is incorrect.", { code: "INVALID_CREDENTIALS" });
      if (!u.emailVerified) fail(403, "Please confirm your email first.", { code: "EMAIL_NOT_VERIFIED", details: { customerId: u.id } });
      db.session = u.id;
      return publicUser(u);
    }, 400),
  register: (body: { email: string; password: string; firstName: string; lastName: string; phone?: string }) =>
    run((db) => {
      const email = body.email.trim().toLowerCase();
      invalid({ firstName: !body.firstName.trim() && "Enter your first name.", lastName: !body.lastName.trim() && "Enter your last name.", email: !EMAIL.test(email) && "Enter a valid email address.", password: weakPassword(body.password) });
      if (db.users.some((u) => u.email === email)) fail(409, "An account with this email already exists. Sign in instead.", { fieldErrors: { email: ["An account with this email already exists."] } });
      const id = nextId(db, "cus");
      db.users.push({ id, email, password: body.password, firstName: body.firstName.trim(), lastName: body.lastName.trim(), phone: body.phone?.trim() || null, emailVerified: false, accountType: "retail" });
      return { customerId: id, email };
    }, 400),
  verifyEmail: (body: { customerId: string; otp: string }) =>
    run((db) => {
      const u = db.users.find((x) => x.id === body.customerId);
      if (!u) fail(404, "Start again from sign in.");
      if (body.otp !== DEMO_CODE) fail(400, "That code isn’t right. In the prototype the code is 123456.", { fieldErrors: { otp: ["That code isn’t right."] } });
      u.emailVerified = true;
      db.session = u.id;
      return publicUser(u);
    }, 400),
  resendVerification: (email: string) => run((db) => ({ customerId: db.users.find((u) => u.email === email.trim().toLowerCase())?.id })),
  logout: () =>
    run((db) => {
      db.session = null;
      return "Signed out";
    }),
  forgotPassword: (_email: string) => run(() => "If an account exists, a code is on its way."),
  verifyResetCode: (body: { email: string; otp: string }) =>
    run(() => {
      if (body.otp !== DEMO_CODE) fail(400, "That code isn’t right. In the prototype the code is 123456.", { fieldErrors: { otp: ["That code isn’t right."] } });
      return { resetToken: body.email.trim().toLowerCase(), resetSecret: "demo" };
    }),
  resetPassword: (body: { resetToken: string; resetSecret: string; newPassword: string }) =>
    run((db) => {
      invalid({ newPassword: weakPassword(body.newPassword) });
      const u = db.users.find((x) => x.email === body.resetToken);
      if (u) u.password = body.newPassword;
      return "Password updated";
    }),
  setupSend: (_email: string) => run(() => "If your account needs setting up, a code is on its way."),
  setupVerify: (body: { email: string; otp: string }) =>
    run(() => {
      fail(404, "Accounts created in store aren’t part of the prototype. Create an account instead.", { fieldErrors: body.otp ? { otp: ["Not available in the prototype."] } : undefined });
      return { setupToken: "", setupSecret: "" };
    }),
  setupComplete: (_body: { setupToken: string; setupSecret: string; password: string }) => run((): Customer => fail(404, "Not available in the prototype.")),
  updateProfile: (body: { firstName?: string; lastName?: string; phone?: string | null }) =>
    run((db) => {
      const u = me(db);
      invalid({ firstName: body.firstName !== undefined && !body.firstName.trim() && "Enter your first name.", lastName: body.lastName !== undefined && !body.lastName.trim() && "Enter your last name." });
      Object.assign(u, { firstName: body.firstName?.trim() ?? u.firstName, lastName: body.lastName?.trim() ?? u.lastName, phone: body.phone === undefined ? u.phone : body.phone });
      return publicUser(u);
    }),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    run((db) => {
      const u = me(db);
      if (u.password !== body.currentPassword) fail(400, "Your current password is incorrect.", { fieldErrors: { currentPassword: ["Your current password is incorrect."] } });
      invalid({ newPassword: weakPassword(body.newPassword) });
      u.password = body.newPassword;
      return "Password changed";
    }),
};

const findLine = (list: CartItemInput[], itemId: string) => {
  const [productId, variantId] = itemId.split(":");
  return list.findIndex((i) => i.productId === productId && (i.variantId ?? "") === variantId);
};

export const cartApi = {
  get: () => run((db) => priceCart(cartOf(db))),
  add: (item: CartItemInput) =>
    run((db) => {
      addItem(cartOf(db), item);
      return priceCart(cartOf(db));
    }),
  setQuantity: (itemId: string, quantity: number) =>
    run((db) => {
      const list = cartOf(db);
      const i = findLine(list, itemId);
      if (i >= 0) {
        const p = products.find((x) => x.id === list[i].productId)!;
        const v = p.variants.find((x) => x.id === list[i].variantId) ?? p.variants[0];
        if (quantity > v.available) fail(409, `Only ${v.available} of ${p.name} available.`);
        list[i].quantity = quantity;
      }
      return priceCart(list);
    }, 140),
  remove: (itemId: string) =>
    run((db) => {
      const list = cartOf(db);
      const i = findLine(list, itemId);
      if (i >= 0) list.splice(i, 1);
      return priceCart(list);
    }, 140),
  clear: () =>
    run((db) => {
      db.carts[me(db).id] = [];
      return priceCart([]);
    }),
  merge: (items: CartItemInput[]) =>
    run((db) => {
      const list = cartOf(db);
      for (const item of items) {
        try {
          addItem(list, item);
        } catch {
          // skip anything that can no longer be added, as the API does
        }
      }
      return priceCart(list);
    }),
};

export const addressApi = {
  list: () => run((db) => (db.addresses[me(db).id] ??= [])),
  create: (body: AddressInput) =>
    run((db) => {
      const list = (db.addresses[me(db).id] ??= []);
      validateAddress(body);
      const address: Address = { _id: nextId(db, "adr"), label: body.label ?? null, fullName: body.fullName.trim(), phone: body.phone ?? null, line1: body.line1.trim(), line2: body.line2 ?? null, city: body.city.trim(), state: body.state, postalCode: body.postalCode.toUpperCase(), country: "CA", isDefault: Boolean(body.isDefault) || list.length === 0 };
      if (address.isDefault) list.forEach((a) => (a.isDefault = false));
      list.push(address);
      return { address, addresses: list };
    }),
  update: (id: string, body: Partial<AddressInput>) =>
    run((db) => {
      const list = (db.addresses[me(db).id] ??= []);
      const a = list.find((x) => x._id === id);
      if (!a) fail(404, "Address not found.");
      const next = { ...a, ...body } as Address;
      validateAddress(next);
      if (body.isDefault) list.forEach((x) => (x.isDefault = false));
      Object.assign(a, next, { postalCode: next.postalCode.toUpperCase() });
      return { address: a, addresses: list };
    }),
  remove: (id: string) =>
    run((db) => {
      const uid = me(db).id;
      db.addresses[uid] = (db.addresses[uid] ?? []).filter((a) => a._id !== id);
      if (db.addresses[uid].length && !db.addresses[uid].some((a) => a.isDefault)) db.addresses[uid][0].isDefault = true;
      return db.addresses[uid];
    }),
};
function validateAddress(a: Pick<AddressInput, "fullName" | "line1" | "city" | "postalCode">) {
  invalid({
    fullName: !a.fullName?.trim() && "Enter the recipient’s name.",
    line1: !a.line1?.trim() && "Enter the street address.",
    city: !a.city?.trim() && "Enter the city.",
    postalCode: !POSTAL.test(a.postalCode ?? "") && "Enter a Canadian postal code, e.g. L6P 2L1.",
  });
}

function expire(db: DB) {
  for (const o of db.orders) {
    if (o.status === "pending_payment" && o.paymentExpiresAt && new Date(o.paymentExpiresAt) < new Date()) {
      o.status = "cancelled";
      o.paymentStatus = "expired";
      o.canPay = false;
      o.canCancel = false;
      o.cancelReason = "Payment not completed in time";
      o.statusHistory = [...(o.statusHistory ?? []), { status: "cancelled", at: now(), note: "Payment window closed" }];
    }
  }
}
const mine = (db: DB) => {
  expire(db);
  const id = me(db).id;
  return db.orders.filter((o) => o.customerId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};
const orderOf = (db: DB, n: string) => mine(db).find((o) => o.orderNumber === n) ?? fail(404, "Order not found.");
const strip = ({ customerId: _c, ...o }: StoredOrder): Order => o;

export const orderApi = {
  place: (body: { addressId?: string; paymentMethod: "card" | "cash_on_delivery"; notes?: string }, idempotencyKey: string) =>
    run((db) => {
      const user = me(db);
      const repeat = db.orders.find((o) => o.id === `ord-${idempotencyKey}`);
      if (repeat) return strip(repeat);
      const address = (db.addresses[user.id] ?? []).find((a) => a._id === body.addressId);
      if (!address) fail(422, "Choose a delivery address.");
      const cart = priceCart(cartOf(db));
      if (!cart.canCheckout) fail(409, "Some items need attention in your bag before checkout.");
      if (body.paymentMethod === "cash_on_delivery" && !RULES.codProvinces.includes(address.state)) fail(422, "Pay on delivery is only available in Ontario.");
      const card = body.paymentMethod === "card";
      const n = ++db.seq.order;
      const order: StoredOrder = {
        id: `ord-${idempotencyKey}`, customerId: user.id, orderNumber: `PW-${100000 + n}`,
        status: card ? "pending_payment" : "confirmed", paymentStatus: "pending", paymentMethod: body.paymentMethod,
        items: cart.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, name: l.name, slug: l.slug, variantName: l.variantName, image: l.image, unitPrice: l.unitPrice, quantity: l.quantity, lineTotal: l.lineTotal })),
        itemCount: cart.itemCount, subtotal: cart.totals.subtotal, shipping: cart.totals.shipping, tax: cart.totals.tax, discount: 0, total: cart.totals.total,
        amountPaid: 0, balanceDue: cart.totals.total, currency: "cad", canPay: card, canCancel: true,
        paymentExpiresAt: card ? new Date(Date.now() + RULES.paymentTimeoutMinutes * 60_000).toISOString() : null,
        shippingAddress: { ...address }, notes: body.notes ?? null, createdAt: now(),
        statusHistory: [{ status: card ? "pending_payment" : "confirmed", at: now(), note: card ? "Waiting for card payment" : "Pay on delivery" }],
      };
      db.orders.push(order);
      db.carts[user.id] = [];
      return strip(order);
    }, 600),
  list: (params: { page?: number; limit?: number }) =>
    run((db) => {
      const all = mine(db);
      const limit = params.limit ?? 10;
      const page = params.page ?? 1;
      const totalPages = Math.max(1, Math.ceil(all.length / limit));
      const pagination: Pagination = { page, limit, total: all.length, totalPages, hasNextPage: page < totalPages, hasPreviousPage: page > 1 };
      return { orders: all.slice((page - 1) * limit, page * limit).map(strip), pagination };
    }),
  get: (orderNumber: string) => run((db) => strip(orderOf(db, orderNumber))),
  cancel: (orderNumber: string, reason?: string) =>
    run((db) => {
      const o = orderOf(db, orderNumber);
      if (!o.canCancel) fail(409, "This order can no longer be cancelled.");
      const refunded = o.amountPaid > 0;
      Object.assign(o, { status: "cancelled", canCancel: false, canPay: false, paymentStatus: refunded ? "refunded" : o.paymentStatus, cancelReason: reason ?? "Cancelled by customer" });
      o.statusHistory = [...(o.statusHistory ?? []), { status: "cancelled", at: now(), note: refunded ? "Refund issued to your card" : null }];
      return strip(o);
    }),
};

const luhn = (n: string) => {
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i]);
    if (i % 2) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return n.length >= 12 && sum % 10 === 0;
};

export const paymentApi = {
  session: (orderNumber: string) =>
    run((db): PaymentSession => {
      const o = orderOf(db, orderNumber);
      if (!o.canPay) fail(409, "This order doesn’t need a payment.");
      const payment: StoredPayment = { id: nextId(db, "pay"), status: "pending", orderNumber, amount: o.balanceDue || o.total };
      db.payments.push(payment);
      return { provider: "mock", payment: { id: payment.id, amount: payment.amount, currency: "cad", status: "pending" }, clientSecret: null, publishableKey: null, expiresAt: o.paymentExpiresAt };
    }),
  mockConfirm: (paymentId: string, card: { number: string; expMonth: number; expYear: number; cvc: string }) =>
    run((db) => {
      const pay = db.payments.find((p) => p.id === paymentId) ?? fail(404, "Payment not found.");
      if (!luhn(card.number)) fail(422, "Check the card number.", { fieldErrors: { number: ["Check the card number."] } });
      const exp = new Date(card.expYear, card.expMonth, 1);
      if (!card.expMonth || card.expMonth > 12 || exp <= new Date()) fail(422, "Check the expiry date.");
      if (!/^\d{3,4}$/.test(card.cvc)) fail(422, "Check the security code.");
      if (card.number === "4000000000000002") Object.assign(pay, { status: "failed", failureReason: "Your card was declined. Try another card." });
      else if (card.number === "4000000000009995") Object.assign(pay, { status: "failed", failureReason: "Insufficient funds. Try another card." });
      else {
        pay.status = "succeeded";
        const o = db.orders.find((x) => x.orderNumber === pay.orderNumber)!;
        Object.assign(o, { status: "confirmed", paymentStatus: "paid", amountPaid: o.total, balanceDue: 0, canPay: false, paymentExpiresAt: null });
        o.statusHistory = [...(o.statusHistory ?? []), { status: "confirmed", at: now(), note: `Paid by card ending ${card.number.slice(-4)}` }];
      }
      return { id: pay.id, status: pay.status, failureReason: pay.failureReason ?? null } as Payment;
    }, 900),
  status: (paymentId: string) =>
    run((db) => {
      const p = db.payments.find((x) => x.id === paymentId) ?? fail(404, "Payment not found.");
      return { id: p.id, status: p.status, failureReason: p.failureReason ?? null } as Payment;
    }),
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

const stripEnquiry = ({ email: _e, ...e }: StoredEnquiry): Enquiry => e;
const myEnquiries = (db: DB) => {
  const email = me(db).email;
  return db.enquiries.filter((e) => e.email === email).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const enquiryApi = {
  submit: (body: EnquiryInput) =>
    run((db) => {
      const titles = body.serviceIds.map((id) => services.find((s) => s.id === id)?.title).filter((t): t is string => Boolean(t));
      if (body.otherServices) titles.push(...body.otherServices.split(",").map((s) => s.trim()).filter(Boolean));
      invalid({
        name: !body.name.trim() && "Enter your name.",
        email: !EMAIL.test(body.email.trim()) && "Enter a valid email address.",
        phone: body.phone.replace(/\D/g, "").length < 10 && "Enter a phone number we can call.",
        serviceIds: !titles.length && "Add at least one service.",
        eventDate: body.eventDate && new Date(body.eventDate) < new Date(new Date().toDateString()) ? "Choose a date in the future." : undefined,
      });
      const n = ++db.seq.enquiry;
      const enquiry: StoredEnquiry = {
        id: nextId(db, "enq"), enquiryNumber: `EV-2026-${String(n).padStart(4, "0")}`, email: body.email.trim().toLowerCase(), status: "new", eventType: body.eventType,
        eventDate: body.eventDate ? new Date(`${body.eventDate}T12:00:00`).toISOString() : null, guests: body.guests ?? null,
        venue: { name: body.venueName ?? null, city: body.city ?? null, state: body.state ?? null }, budget: body.budget ?? null, message: body.message ?? null,
        services: titles.map((title) => ({ title })), updates: [], quote: null, billing: { quoted: null, paid: 0, balance: null }, payments: [],
        history: [{ status: "new", at: now() }], createdAt: now(),
      };
      db.enquiries.push(enquiry);
      return { enquiry: stripEnquiry(enquiry) };
    }, 700),
  mine: () => run((db) => myEnquiries(db).map(stripEnquiry)),
  get: (number: string) => run((db) => stripEnquiry(myEnquiries(db).find((e) => e.enquiryNumber === number) ?? fail(404, "Enquiry not found."))),
  cancel: (number: string) =>
    run((db) => {
      const e = myEnquiries(db).find((x) => x.enquiryNumber === number) ?? fail(404, "Enquiry not found.");
      if (!["new", "contacted", "quote_sent"].includes(e.status)) fail(409, "This enquiry can no longer be cancelled.");
      e.status = "cancelled";
      e.history = [...(e.history ?? []), { status: "cancelled", at: now() }];
      return stripEnquiry(e);
    }),
};

export const supportApi = {
  contact: (body: { name: string; email: string; phone?: string; topic: string; subject: string; message: string; orderNumber?: string }) =>
    run(() => {
      invalid({
        name: !body.name.trim() && "Enter your name.",
        email: !EMAIL.test(body.email.trim()) && "Enter a valid email address.",
        subject: !body.subject.trim() && "Add a subject.",
        message: body.message.trim().length < 10 && "Tell us a little more (at least 10 characters).",
      });
      return "Message sent";
    }, 500),
};
