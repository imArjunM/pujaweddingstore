/**
 * The prototype's data was recorded on one day; it is shown as if it happened relative to today.
 * Both the shop and the admin dashboard shift dates by the same amount, kept once per browser,
 * so an order "3 days ago" in the shop is 3 days ago in the admin too.
 * (dashboard/src/demo/time.ts is a copy of this file.)
 */
export const EPOCH_KEY = "pws-demo-epoch";

export function demoShift(capturedAt: string): number {
  try {
    const saved = JSON.parse(window.localStorage.getItem(EPOCH_KEY) ?? "null") as { capturedAt: string; shift: number } | null;
    if (saved && saved.capturedAt === capturedAt) return saved.shift;
    const shift = Date.now() - Date.parse(capturedAt);
    window.localStorage.setItem(EPOCH_KEY, JSON.stringify({ capturedAt, shift }));
    return shift;
  } catch {
    return Date.now() - Date.parse(capturedAt);
  }
}

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;
const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** A deep copy with every timestamp (and plain YYYY-MM-DD date) moved forward by `ms`. */
export function shiftDates<T>(value: T, ms: number): T {
  if (typeof value === "string") {
    if (ISO.test(value)) return new Date(Date.parse(value) + ms).toISOString() as T;
    if (DAY_ONLY.test(value)) return new Date(Date.parse(`${value}T12:00:00Z`) + ms).toISOString().slice(0, 10) as T;
    return value;
  }
  if (Array.isArray(value)) return value.map((v) => shiftDates(v, ms)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shiftDates(v, ms)])) as T;
  return value;
}
