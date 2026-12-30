import { HomePage } from "@/components/home";
import { getArticles, getCategories, getProducts, getServices } from "@/lib/catalog";
import { store, type NavData } from "@/lib/content";

export const revalidate = 120;
export const metadata = { alternates: { canonical: "/" } };

export default async function Page() {
  const [puja, wedding, occasions, services, articles, featured] = await Promise.all([
    getCategories("puja"),
    getCategories("wedding"),
    getCategories("occasions"),
    getServices(),
    getArticles(),
    getProducts({ featured: true, limit: 6 }),
  ]);
  // Fall back to the newest pieces when nothing is marked "feature on the home page".
  const products = featured.products.length ? featured.products : (await getProducts({ limit: 3 })).products;
  const asCollection = (c: { name: string; slug: string; description: string | null; keywords: string }) => ({ title: c.name, slug: c.slug, description: c.description ?? "", keywords: c.keywords });
  const nav: NavData = {
    puja: puja.map(asCollection),
    wedding: wedding.map(asCollection),
    occasions: occasions.map(asCollection),
    services: services.map((s) => ({ title: s.title, slug: s.slug, description: s.summary ?? "", keywords: s.keywords })),
    articles: [],
  };
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://pujaweddingstore.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: store.name,
    url: site,
    telephone: store.phone,
    email: store.email,
    foundingDate: "1999",
    address: { "@type": "PostalAddress", streetAddress: store.addressLines[0], addressLocality: "Brampton", addressRegion: "ON", postalCode: "L6P 2L1", addressCountry: "CA" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <HomePage nav={nav} featured={products.slice(0, 3)} articles={articles} />
    </>
  );
}
