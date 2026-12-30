import type { ProductPage } from "@/lib/types";
import { categories, products, summary } from "./data";

export interface DemoProductQuery {
  section?: string;
  category?: string;
  search?: string;
  featured?: boolean | string;
  sort?: string;
  page?: number | string;
  limit?: number | string;
  inStock?: boolean | string;
}

const truthy = (v: unknown) => v === true || v === "true" || v === "1";

/** Filters, sorts and pages the sample products the same way the API does. */
export function queryProducts(q: DemoProductQuery = {}): ProductPage {
  let rows = products;
  if (q.category) rows = rows.filter((p) => p.category?.slug === q.category || p.occasions.some((o) => o.slug === q.category));
  else if (q.section) {
    const inSection = new Set(categories.filter((c) => c.section === q.section).map((c) => c.slug));
    rows = rows.filter((p) => (p.category && inSection.has(p.category.slug)) || p.occasions.some((o) => inSection.has(o.slug)));
  }
  if (truthy(q.featured)) rows = rows.filter((p) => p.isFeatured);
  if (truthy(q.inStock)) rows = rows.filter((p) => p.inStock);
  const term = q.search?.trim().toLowerCase();
  if (term) {
    const words = term.split(/\s+/);
    rows = rows.filter((p) => {
      const hay = `${p.name} ${p.description} ${p.category?.name} ${p.occasions.map((o) => o.name).join(" ")}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }
  const sorted = [...rows];
  switch (q.sort) {
    case "price-asc": sorted.sort((a, b) => a.minPrice - b.minPrice); break;
    case "price-desc": sorted.sort((a, b) => b.minPrice - a.minPrice); break;
    case "name-asc": sorted.sort((a, b) => a.name.localeCompare(b.name)); break;
    case "best-selling": sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured)); break;
    default: break;
  }
  const limit = Math.min(48, Math.max(1, Number(q.limit ?? 24) || 24));
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(totalPages, Math.max(1, Number(q.page ?? 1) || 1));
  return {
    products: sorted.slice((page - 1) * limit, page * limit).map(summary),
    pagination: { page, limit, total, totalPages: total ? totalPages : 0, hasNextPage: page < totalPages, hasPreviousPage: page > 1 },
    priceRange: { min: Math.min(...products.map((p) => p.minPrice)), max: Math.max(...products.map((p) => p.maxPrice)) },
  };
}
