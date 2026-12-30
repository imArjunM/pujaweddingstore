const money = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });
const moneyInr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export function formatMoney(amount: number | null | undefined, currency = "cad") {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return "—";
  return (currency.toLowerCase() === "inr" ? moneyInr : money).format(amount);
}

export function priceRange(min: number, max: number) {
  return min === max ? formatMoney(min) : `${formatMoney(min)} – ${formatMoney(max)}`;
}

export function formatDate(value: string | Date | null | undefined, opts: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  return Number.isNaN(d.getTime()) ? "—" : new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", ...opts }).format(d);
}

export const titleCase = (s: string) => s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
