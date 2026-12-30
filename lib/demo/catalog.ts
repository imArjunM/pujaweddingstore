/**
 * Prototype stand-in for lib/catalog.ts: the same functions, answered from the sample data.
 * next.config.ts points "@/lib/catalog" here when NEXT_PUBLIC_DEMO_MODE=1.
 */
import type { ArticleDetail, ArticleSummary, CatalogSection, CategorySummary, EventServiceSummary, ProductDetail, ProductPage, ProductSummary } from "@/lib/types";
import { articles, categories, products, services, summary } from "./data";
import { queryProducts } from "./query";

export const REVALIDATE = 3600;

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

export async function getCategories(section: CatalogSection): Promise<CategorySummary[]> {
  return categories.filter((c) => c.section === section);
}

export async function getCategory(section: CatalogSection, slug: string) {
  return (await getCategories(section)).find((c) => c.slug === slug) ?? null;
}

export async function getProducts(query: ProductQuery = {}): Promise<ProductPage & { unavailable?: boolean }> {
  return queryProducts(query);
}

export async function getProduct(slug: string): Promise<{ product: ProductDetail; related: ProductSummary[] } | null> {
  const product = products.find((p) => p.slug === slug);
  if (!product) return null;
  const related = products.filter((p) => p.id !== product.id && p.category?.slug === product.category?.slug).concat(products.filter((p) => p.id !== product.id && p.isFeatured));
  const unique = [...new Map(related.map((p) => [p.id, p])).values()].slice(0, 6).map(summary);
  return { product, related: unique };
}

export async function getServices(): Promise<EventServiceSummary[]> {
  return services;
}

export async function getService(slug: string) {
  return services.find((s) => s.slug === slug) ?? null;
}

export async function getArticles(tag?: string): Promise<ArticleSummary[]> {
  return articles.filter((a) => !tag || a.tags.includes(tag)).map(({ sections: _s, related: _r, ...a }) => a);
}

export async function getArticle(slug: string): Promise<ArticleDetail | null> {
  return articles.find((a) => a.slug === slug) ?? null;
}

export async function getNavigation() {
  const [puja, wedding, occasions] = await Promise.all([getCategories("puja"), getCategories("wedding"), getCategories("occasions")]);
  return { puja, wedding, occasions, services, articles: await getArticles() };
}
export type Navigation = Awaited<ReturnType<typeof getNavigation>>;
