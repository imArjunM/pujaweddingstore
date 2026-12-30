import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getProducts } from "@/lib/catalog";
import { PageHero, ProductGrid } from "@/components/ui";
import type { CatalogSection, CategorySummary } from "@/lib/types";

export const metadata: Metadata = {
  title: "Shop all",
  description: "Puja essentials, wedding pieces and festival items from Puja & Wedding Store in Brampton, with live prices and stock.",
  // Filtered, sorted and paged views all point search engines at the main shop page.
  alternates: { canonical: "/shop" },
};

const SORTS = [
  ["newest", "Newest"],
  ["best-selling", "Best selling"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["name-asc", "Name A–Z"],
] as const;
const SECTIONS: [CatalogSection, string][] = [
  ["puja", "Puja"],
  ["wedding", "Wedding"],
  ["occasions", "Occasions"],
];

type Search = { section?: string; category?: string; q?: string; sort?: string; page?: string; instock?: string };

export default async function ShopPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const section = SECTIONS.find(([s]) => s === sp.section)?.[0];
  const sort = SORTS.find(([s]) => s === sp.sort)?.[0] ?? "newest";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const q = sp.q?.trim().slice(0, 100) || undefined;
  const inStock = sp.instock === "1" || undefined;

  const [result, ...cats] = await Promise.all([
    getProducts({ section: sp.category ? undefined : section, category: sp.category, search: q, sort, page, limit: 24, inStock }),
    ...SECTIONS.map(([s]) => getCategories(s)),
  ]);
  const categories = Object.fromEntries(SECTIONS.map(([s], i) => [s, cats[i]])) as Record<CatalogSection, CategorySummary[]>;
  const current = sp.category ? SECTIONS.flatMap(([s]) => categories[s]).find((c) => c.slug === sp.category) : undefined;

  const href = (next: Partial<Search>) => {
    const merged: Search = { section, category: sp.category, q, sort: sort === "newest" ? undefined : sort, instock: inStock ? "1" : undefined, ...next };
    const out = new URLSearchParams();
    for (const [k, v] of Object.entries(merged)) if (v) out.set(k, String(v));
    const s = out.toString();
    return s ? `/shop?${s}` : "/shop";
  };
  const { pagination } = result;
  const title = current?.name ?? (q ? `Results for “${q}”` : section ? `Shop ${SECTIONS.find(([s]) => s === section)?.[1].toLowerCase()}` : "Shop all");

  return (
    <main id="main">
      <PageHero eyebrow="The shop" title={title} intro={current?.description ?? "Every piece listed online, with live prices and stock. Many more are available in the Brampton store."} trail={[{ label: "Shop", href: "/shop" }, ...(current ? [{ label: current.name }] : [])]} />
      <section className="container section section--tight">
        <div className="shop-layout">
          <aside className="shop-filters" aria-label="Filter products">
            <nav aria-label="Sections">
              <h2>Section</h2>
              <ul>
                <li>
                  <Link href={href({ section: undefined, category: undefined, page: undefined })} aria-current={!section && !sp.category ? "page" : undefined}>
                    Everything
                  </Link>
                </li>
                {SECTIONS.map(([s, label]) => (
                  <li key={s}>
                    <Link href={href({ section: s, category: undefined, page: undefined })} aria-current={section === s && !sp.category ? "page" : undefined}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {SECTIONS.filter(([s]) => !section || s === section).map(([s, label]) => {
              const list = categories[s].filter((c) => c.productCount > 0);
              if (!list.length) return null;
              return (
                <nav key={s} aria-label={`${label} collections`}>
                  <h2>{label} collections</h2>
                  <ul>
                    {list.map((c) => (
                      <li key={c.slug}>
                        <Link href={href({ category: c.slug, section: s, page: undefined })} aria-current={sp.category === c.slug ? "page" : undefined}>
                          {c.name} <small>{c.productCount}</small>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              );
            })}
          </aside>
          <div>
            <form className="listing-bar" action="/shop">
              {section && <input type="hidden" name="section" value={section} />}
              {sp.category && <input type="hidden" name="category" value={sp.category} />}
              {q && <input type="hidden" name="q" value={q} />}
              <span className="listing-bar__count">
                <strong>{pagination.total}</strong> {pagination.total === 1 ? "piece" : "pieces"}
              </span>
              <span style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <label className="small" style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <input type="checkbox" name="instock" value="1" defaultChecked={Boolean(inStock)} /> In stock only
                </label>
                <span className="field" style={{ minWidth: 200 }}>
                  <label htmlFor="sort" className="sr-only">
                    Sort by
                  </label>
                  <select id="sort" name="sort" defaultValue={sort}>
                    {SORTS.map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </span>
                <button className="button button--sm button--outline" type="submit">
                  Apply
                </button>
              </span>
            </form>
            <ProductGrid
              products={result.products}
              empty={result.unavailable ? "The shop is being updated. Please try again in a moment, or call the store." : q ? `Nothing matches “${q}”. Try a broader word, or ask the team.` : "Nothing is listed here yet. Many pieces are available in the Brampton store."}
            />
            {pagination.totalPages > 1 && (
              <nav className="pager" aria-label="Pages">
                {pagination.hasPreviousPage ? <Link className="button button--sm button--outline" href={href({ page: String(page - 1) })}>Previous</Link> : <span />}
                <span>
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                {pagination.hasNextPage ? <Link className="button button--sm button--outline" href={href({ page: String(page + 1) })}>Next</Link> : <span />}
              </nav>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
