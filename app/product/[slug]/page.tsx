import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Plus, Store, Info } from "lucide-react";
import { featuredProducts, findCollection, sectionOf, store } from "@/lib/content";
import { Visual } from "@/components/photo";
import { AddToBagButton, RecordRecent, SaveButton } from "@/components/client";
import { Breadcrumbs, CollectionCard, ProductCard, productItem } from "@/components/ui";

export async function generateStaticParams() {
  return featuredProducts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = featuredProducts.find((p) => p.slug === slug);
  if (!product) return { title: "Product not found", robots: { index: false } };
  return { title: product.title, description: `${product.title} from the Puja & Wedding Store catalogue. Confirm current price and availability on the official store.` };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = featuredProducts.find((p) => p.slug === slug);
  if (!product) notFound();
  const item = productItem(product);
  const category = findCollection(product.categorySlug);
  const section = sectionOf(product.categorySlug) ?? "puja";
  const others = featuredProducts.filter((p) => p.slug !== product.slug);

  return (
    <main id="main">
      <RecordRecent item={item} />
      <section className="container section section--tight">
        <Breadcrumbs trail={[{ label: section === "puja" ? "Puja" : "Wedding", href: `/${section}` }, { label: product.category, href: `/${section}/${product.categorySlug}` }, { label: product.title }]} />
        <div className="detail" style={{ marginTop: 24 }}>
          <div className="detail__art">
            <div className="frame">
              <div className="frame__inner">
                <Visual slug={product.slug} tone="sand" priority sizes="(max-width: 960px) 100vw, 50vw" />
              </div>
            </div>
            <span className="tag detail__caption">Representative image · see official listing for the item</span>
          </div>
          <div className="detail__copy">
            <span className="eyebrow">{product.category}</span>
            <h1 className="h-section">{product.title}</h1>
            <p className="copy">{product.note}. Current price, description and availability are shown on the official store listing and confirmed at checkout.</p>
            <div className="detail__buttons">
              <AddToBagButton item={item} />
              <SaveButton item={item} variant="button" />
            </div>
            <a className="text-link" href={product.href} target="_blank" rel="noreferrer">
              View price &amp; stock on official store <ArrowUpRight size={14} aria-hidden="true" />
            </a>

            <div className="info-list">
              <details open>
                <summary>
                  Price &amp; availability <Plus size={20} aria-hidden="true" />
                </summary>
                <div>Prices and stock change, so they are always shown live on the official store. Some pieces are sold in store only — the listing will say so.</div>
              </details>
              <details>
                <summary>
                  See it in person <Plus size={20} aria-hidden="true" />
                </summary>
                <div>
                  Visit the store at {store.address}, or call <a className="inline-link" href={`tel:${store.phone.replaceAll(" ", "")}`}>{store.phone}</a> to check before you travel.
                </div>
              </details>
              <details>
                <summary>
                  Questions about this item <Plus size={20} aria-hidden="true" />
                </summary>
                <div>
                  Email <a className="inline-link" href={`mailto:${store.email}?subject=${encodeURIComponent(`Question about ${product.title}`)}`}>{store.email}</a> with the item name and the team will help with size, material or alternatives.
                </div>
              </details>
            </div>
            <div className="note" style={{ marginTop: 24 }}>
              <Info size={16} aria-hidden="true" />
              <span>Adding to your bag keeps a list in this browser. Checkout and payment take place on the official store.</span>
            </div>
          </div>
        </div>
      </section>

      {category && (
        <section className="section bg-sand">
          <div className="container">
            <div className="split split--even">
              <div className="split__intro">
                <span className="eyebrow">From the collection</span>
                <h2 className="h-section">{category.title}</h2>
                <p className="copy">{category.description}</p>
                <div className="actions">
                  <Link className="button" href={`/${section}/${category.slug}`}>
                    Explore {category.title} <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                  <a className="text-link" href={`${store.site}/product-category/${category.slug}/`} target="_blank" rel="noreferrer">
                    <Store size={14} aria-hidden="true" /> Full catalogue
                  </a>
                </div>
              </div>
              <div style={{ maxWidth: 460, width: "100%", justifySelf: "end" }}>
                <CollectionCard item={category} href={`/${section}/${category.slug}`} tone="paper" heading="h3" />
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="container section">
        <div className="section-head">
          <div className="section-head__text">
            <span className="eyebrow">You may also like</span>
            <h2 className="h-section">More from the catalogue</h2>
          </div>
        </div>
        <div className="grid grid--3">
          {others.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
    </main>
  );
}
