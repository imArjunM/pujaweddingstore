import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Plus, Truck, Store } from "lucide-react";
import { store } from "@/lib/content";
import { getProduct, getProducts } from "@/lib/catalog";
import { RecordRecent } from "@/components/client";
import { ProductBuy } from "@/components/product-buy";
import { RemoteImage } from "@/components/remote-image";
import { Breadcrumbs, ProductGrid, StockNote, productItem } from "@/components/ui";

export const revalidate = 120;

export async function generateStaticParams() {
  // Pre-render the first page of products; the rest render on first visit and are then cached.
  const { products } = await getProducts({ limit: 48 });
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProduct(slug).catch(() => null);
  if (!data) return { title: "Product not found", robots: { index: false } };
  const p = data.product;
  return {
    title: p.name,
    description: p.description?.slice(0, 160) ?? `${p.name} from Puja & Wedding Store, Brampton.`,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { images: p.images[0] ? [p.images[0]] : undefined },
  };
}

const sectionLabel = { puja: "Puja", wedding: "Wedding", occasions: "Occasions" } as const;

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getProduct(slug);
  if (!data) notFound();
  const { product, related } = data;
  const item = productItem(product);
  const cat = product.category;
  const [main, ...gallery] = product.images;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? undefined,
    image: product.images,
    sku: product.variants[0]?.sku,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "CAD",
      lowPrice: product.minPrice,
      highPrice: product.maxPrice,
      availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <RecordRecent item={item} />
      <section className="container section section--tight">
        <Breadcrumbs
          trail={[
            ...(cat ? [{ label: sectionLabel[cat.section], href: `/${cat.section}` }, { label: cat.name, href: `/${cat.section}/${cat.slug}` }] : [{ label: "Shop", href: "/shop" }]),
            { label: product.name },
          ]}
        />
        <div className="detail" style={{ marginTop: 24 }}>
          <div className="detail__art">
            <div className="frame">
              <div className="frame__inner">
                <RemoteImage src={main} alt={product.name} slug={cat?.slug ?? product.slug} tone="sand" priority sizes="(max-width: 960px) 100vw, 50vw" artOnly />
              </div>
            </div>
            {gallery.length > 0 && (
              <div className="detail__thumbs">
                {gallery.slice(0, 4).map((src) => (
                  <div className="detail__thumb" key={src}>
                    <RemoteImage src={src} alt="" sizes="120px" />
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="detail__copy">
            {cat && <span className="eyebrow">{cat.name}</span>}
            <h1 className="h-section">{product.name}</h1>
            <StockNote product={product} />
            <ProductBuy product={product} item={item} />
            {product.description && <p className="copy" style={{ whiteSpace: "pre-line" }}>{product.description}</p>}

            <div className="info-list">
              <details open>
                <summary>
                  Delivery &amp; pickup <Plus size={20} aria-hidden="true" />
                </summary>
                <div>
                  <Truck size={15} aria-hidden="true" style={{ verticalAlign: "-2px" }} /> Delivery cost is shown in your bag and confirmed from your address at checkout. Orders over the free-delivery amount ship free. Prefer to collect? Mention it in your order notes.
                </div>
              </details>
              <details>
                <summary>
                  See it in person <Plus size={20} aria-hidden="true" />
                </summary>
                <div>
                  <Store size={15} aria-hidden="true" style={{ verticalAlign: "-2px" }} /> Visit the store at {store.address}, or call{" "}
                  <a className="inline-link" href={`tel:${store.phone.replaceAll(" ", "")}`}>
                    {store.phone}
                  </a>{" "}
                  to check before you travel.
                </div>
              </details>
              <details>
                <summary>
                  Questions about this item <Plus size={20} aria-hidden="true" />
                </summary>
                <div>
                  Ask about size, material or alternatives through the{" "}
                  <Link className="inline-link" href={`/contact?subject=${encodeURIComponent(product.name)}`}>
                    contact form
                  </Link>{" "}
                  or email{" "}
                  <a className="inline-link" href={`mailto:${store.email}?subject=${encodeURIComponent(`Question about ${product.name}`)}`}>
                    {store.email}
                  </a>
                  .
                </div>
              </details>
            </div>
            {product.occasions.length > 0 && (
              <div className="chips" style={{ marginTop: 24 }}>
                {product.occasions.map((o) => (
                  <Link key={o.slug} className="chip" href={`/occasions/${o.slug}`}>
                    {o.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section bg-sand">
          <div className="container">
            <div className="section-head">
              <div className="section-head__text">
                <span className="eyebrow">You may also like</span>
                <h2 className="h-section">{cat ? `More from ${cat.name}` : "More from the shop"}</h2>
              </div>
              {cat && (
                <Link className="text-link" href={`/${cat.section}/${cat.slug}`}>
                  View the collection <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              )}
            </div>
            <ProductGrid products={related.slice(0, 3)} />
          </div>
        </section>
      )}
    </main>
  );
}
