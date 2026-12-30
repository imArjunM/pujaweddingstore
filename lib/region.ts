export const PROVINCES = [
  ["ON", "Ontario"], ["QC", "Quebec"], ["BC", "British Columbia"], ["AB", "Alberta"], ["MB", "Manitoba"], ["SK", "Saskatchewan"],
  ["NS", "Nova Scotia"], ["NB", "New Brunswick"], ["NL", "Newfoundland and Labrador"], ["PE", "Prince Edward Island"],
  ["NT", "Northwest Territories"], ["YT", "Yukon"], ["NU", "Nunavut"],
] as const;

/** "l6p2l1" → "L6P 2L1" */
export function formatPostalCode(value: string) {
  const v = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  return v.length > 3 ? `${v.slice(0, 3)} ${v.slice(3)}` : v;
}
export const isPostalCode = (value: string) => /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z] ?\d[ABCEGHJ-NPRSTV-Z]\d$/i.test(value.trim());
