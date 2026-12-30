import type { MetadataRoute } from "next";
import { getArticles, getCategories, getProducts, getServices } from "@/lib/catalog";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = process.env.NEXT_PUBLIC_SITE_URL;
  if (!origin) return [];
  const [puja, wedding, occasions, services, articles] = await Promise.all([getCategories("puja"), getCategories("wedding"), getCategories("occasions"), getServices(), getArticles()]);
  // The API pages products 48 at a time; walk the pages (capped, so a huge catalogue can't stall the build).
  const productSlugs: string[] = [];
  for (let page = 1; page <= 40; page++) {
    const res = await getProducts({ limit: 48, page });
    productSlugs.push(...res.products.map((p) => p.slug));
    if (!res.pagination.hasNextPage) break;
  }
  const base = ["/", "/shop", "/puja", "/wedding", "/occasions", "/services", "/our-story", "/gallery", "/journal", "/contact"];
  const nested = [
    ...puja.map((c) => `/puja/${c.slug}`),
    ...wedding.map((c) => `/wedding/${c.slug}`),
    ...occasions.map((c) => `/occasions/${c.slug}`),
    ...services.map((c) => `/services/${c.slug}`),
    ...productSlugs.map((slug) => `/product/${slug}`),
    ...articles.map((a) => `/journal/${a.slug}`),
  ];
  return [...base, ...nested].map((path) => ({ url: `${origin}${path}`, changeFrequency: path.startsWith("/product/") ? "weekly" : "monthly", priority: path === "/" ? 1 : 0.65 }));
}
