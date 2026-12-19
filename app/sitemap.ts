import type { MetadataRoute } from "next";
import { articles, featuredProducts, occasions, pujaCategories, services, weddingCategories } from "@/lib/content";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = process.env.NEXT_PUBLIC_SITE_URL;
  if (!origin) return [];
  const base = ["/", "/puja", "/wedding", "/occasions", "/services", "/our-story", "/gallery", "/journal", "/contact", "/search"];
  const nested = [
    ...pujaCategories.map((c) => `/puja/${c.slug}`),
    ...weddingCategories.map((c) => `/wedding/${c.slug}`),
    ...occasions.map((c) => `/occasions/${c.slug}`),
    ...services.map((c) => `/services/${c.slug}`),
    ...featuredProducts.map((p) => `/product/${p.slug}`),
    ...articles.map((a) => `/journal/${a.slug}`),
  ];
  return [...base, ...nested].map((path) => ({ url: `${origin}${path}`, changeFrequency: "monthly", priority: path === "/" ? 1 : 0.65 }));
}
