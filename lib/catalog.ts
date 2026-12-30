import "server-only";

import { serverBaseURL, STORE_CURRENCY } from "@/lib/api/config";
import * as fallback from "@/lib/content";
import type {
  ArticleDetail,
  ArticleSummary,
  CatalogSection,
  CategorySummary,
  EventServiceSummary,
  ProductDetail,
  ProductPage,
  ProductSummary,
} from "@/lib/types";

/**
 * Server-side catalogue reads. Pages are rendered on the server and cached for
 * REVALIDATE seconds (incremental static regeneration), so the API is called at most
 * once per page per window, however many shoppers arrive.
 *
 * Collections, services and articles fall back to the built-in copy in lib/content.ts
 * when the API cannot be reached, so the site never shows an empty menu. Products and
 * prices have no fallback: they are only ever shown as the API returns them.
 */
export const REVALIDATE = Number(process.env.CATALOG_REVALIDATE_SECONDS ?? 120);

class NotFound extends Error {}

async function get<T>(path: string, revalidate = REVALIDATE): Promise<T> {
  const res = await fetch(`${serverBaseURL()}${path}`, {
    headers: { Accept: "application/json", "X-Currency": STORE_CURRENCY },
    next: { revalidate, tags: ["catalog"] },
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 404) throw new NotFound(path);
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  const body = (await res.json()) as { data: T };
  return body.data;
}

function warn(what: string, error: unknown) {
  if (process.env.NODE_ENV !== "test") console.warn(`[catalog] ${what}: using built-in copy (${(error as Error).message})`);
}

const qs = (params: Record<string, string | number | boolean | undefined | null>) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") s.set(k, String(v));
  const out = s.toString();
  return out ? `?${out}` : "";
};

// ── Collections ──
function fallbackCategories(section: CatalogSection): CategorySummary[] {
  return fallback.sectionMeta[section].items.map((c, i) => ({
    id: c.slug,
    name: c.title,
    slug: c.slug,
    section,
    description: c.description,
    keywords: c.keywords ?? "",
    sortOrder: (i + 1) * 10,
    image: null,
    productCount: 0,
  }));
}

export async function getCategories(section: CatalogSection): Promise<CategorySummary[]> {
  try {
    const { categories } = await get<{ categories: CategorySummary[] }>(`/store/categories${qs({ section })}`);
    return categories.length ? categories : fallbackCategories(section);
  } catch (error) {
    warn(`categories (${section})`, error);
    return fallbackCategories(section);
  }
}

export async function getCategory(section: CatalogSection, slug: string) {
  return (await getCategories(section)).find((c) => c.slug === slug) ?? null;
}

// ── Products ──
export interface ProductQuery {
  section?: CatalogSection;
  category?: string;
  search?: string;
  featured?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
  inStock?: boolean;
}

const EMPTY_PAGE: ProductPage = {
  products: [],
  pagination: { page: 1, limit: 24, total: 0, totalPages: 0, hasNextPage: false, hasPreviousPage: false },
};

/** Never throws: an unreachable API shows "nothing listed yet" rather than an error page. */
export async function getProducts(query: ProductQuery = {}): Promise<ProductPage & { unavailable?: boolean }> {
  try {
    return await get<ProductPage>(`/store/products${qs({ ...query, limit: query.limit ?? 24 })}`);
  } catch (error) {
    warn("products", error);
    return { ...EMPTY_PAGE, unavailable: true };
  }
}

/** null when the product does not exist. Other failures throw, so a cached page keeps being served. */
export async function getProduct(slug: string): Promise<{ product: ProductDetail; related: ProductSummary[] } | null> {
  try {
    return await get<{ product: ProductDetail; related: ProductSummary[] }>(`/store/products/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error instanceof NotFound) return null;
    throw error;
  }
}

// ── Services ──
function fallbackServices(): EventServiceSummary[] {
  return fallback.services.map((s, i) => ({
    id: s.slug,
    title: s.title,
    slug: s.slug,
    summary: s.description,
    description: null,
    priceNote: null,
    keywords: s.keywords ?? "",
    image: null,
    sortOrder: (i + 1) * 10,
  }));
}

export async function getServices(): Promise<EventServiceSummary[]> {
  try {
    const { services } = await get<{ services: EventServiceSummary[] }>(`/store/services${qs({ limit: 100 })}`);
    return services.length ? services : fallbackServices();
  } catch (error) {
    warn("services", error);
    return fallbackServices();
  }
}

export async function getService(slug: string) {
  return (await getServices()).find((s) => s.slug === slug) ?? null;
}

// ── Journal ──
function fallbackArticles(): ArticleDetail[] {
  return fallback.articles.map((a) => ({
    id: a.slug,
    title: a.title,
    slug: a.slug,
    dek: a.dek,
    coverImage: null,
    readTimeMinutes: Number.parseInt(a.readTime, 10) || 3,
    tags: [],
    publishedAt: null,
    authorName: fallback.store.name,
    sections: a.body.map((b) => ({ heading: b.heading, text: b.text, list: b.list ?? [] })),
    related: a.related,
  }));
}

export async function getArticles(tag?: string): Promise<ArticleSummary[]> {
  try {
    const { articles } = await get<{ articles: ArticleSummary[] }>(`/store/articles${qs({ tag, limit: 50 })}`);
    return articles.length || tag ? articles : fallbackArticles();
  } catch (error) {
    warn("articles", error);
    return fallbackArticles();
  }
}

export async function getArticle(slug: string): Promise<ArticleDetail | null> {
  try {
    const { article } = await get<{ article: ArticleDetail }>(`/store/articles/${encodeURIComponent(slug)}`);
    return article;
  } catch (error) {
    if (error instanceof NotFound) return fallbackArticles().find((a) => a.slug === slug) ?? null;
    warn(`article ${slug}`, error);
    return fallbackArticles().find((a) => a.slug === slug) ?? null;
  }
}

// ── Everything the menus and search need, in one call per page render ──
export async function getNavigation() {
  const [puja, wedding, occasions, services, articles] = await Promise.all([
    getCategories("puja"),
    getCategories("wedding"),
    getCategories("occasions"),
    getServices(),
    getArticles(),
  ]);
  return { puja, wedding, occasions, services, articles };
}
export type Navigation = Awaited<ReturnType<typeof getNavigation>>;
