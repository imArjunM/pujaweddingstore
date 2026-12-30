"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Search, SearchX } from "lucide-react";
import { searchIndex, type SearchEntry } from "@/lib/content";
import { runSearch, Highlight, useProductSearch } from "@/lib/search";
import { useNav } from "@/lib/nav";
import { Visual } from "@/components/photo";
import { RemoteImage } from "@/components/remote-image";
import { Breadcrumbs } from "@/components/ui";
import { useList } from "@/lib/store";

const TYPES: SearchEntry["type"][] = ["Product", "Puja", "Wedding", "Occasion", "Service", "Journal", "Page"];
const LABEL: Record<SearchEntry["type"], string> = { Product: "Items", Puja: "Puja", Wedding: "Wedding", Occasion: "Occasions", Service: "Services", Journal: "Journal", Page: "Pages" };
const POPULAR = ["Diwali", "Murti", "Garland", "Mandir", "Silver", "Diya", "Mandap", "Rakhi", "Samagri", "Invitation"];

export default function SearchResults() {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q") ?? "";
  const typeParam = params.get("type") as SearchEntry["type"] | null;
  const [value, setValue] = useState(q);
  const recent = useList("recent");
  useEffect(() => setValue(q), [q]);

  const nav = useNav();
  const { puja: pujaCategories, wedding: weddingCategories, occasions } = nav;
  const index = useMemo(() => searchIndex(nav), [nav]);
  // Products come live from the API; everything else is searched here.
  const live = useProductSearch(q, 24);
  const all = useMemo(
    () => (q.trim() ? [...live.entries, ...runSearch(index, q)] : typeParam ? index.filter((e) => e.type === typeParam) : []),
    [index, q, typeParam, live.entries],
  );
  const counts = useMemo(() => Object.fromEntries(TYPES.map((t) => [t, all.filter((r) => r.type === t).length])) as Record<SearchEntry["type"], number>, [all]);
  const results = typeParam && q.trim() ? all.filter((r) => r.type === typeParam) : all;

  const setParams = (next: { q?: string; type?: string | null }) => {
    const sp = new URLSearchParams();
    const nq = next.q ?? q;
    const nt = next.type === undefined ? typeParam : next.type;
    if (nq) sp.set("q", nq);
    if (nt) sp.set("type", nt);
    router.replace(`/search${sp.toString() ? `?${sp}` : ""}`, { scroll: false });
  };

  const hasQuery = q.trim().length > 0 || !!typeParam;

  return (
    <main id="main">
      <section className="page-hero search-hero">
        <div className="container" style={{ paddingBlock: "clamp(40px,5vw,72px)" }}>
          <Breadcrumbs trail={[{ label: "Search" }]} />
          <span className="eyebrow">Search the store</span>
          <h1 className="h-display" style={{ margin: "18px 0 0" }}>
            {q ? (
              <>
                Results for <span className="italic">“{q}”</span>
              </>
            ) : typeParam ? (
              LABEL[typeParam]
            ) : (
              "What are you looking for?"
            )}
          </h1>
          <form
            role="search"
            className="search-hero__form"
            onSubmit={(e) => {
              e.preventDefault();
              setParams({ q: value.trim(), type: null });
            }}
          >
            <div className="search-field">
              <Search size={28} aria-hidden="true" />
              <input type="search" name="q" aria-label="Search collections, items and services" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Diya, garland, Diwali, mandap…" autoComplete="off" />
              <button type="submit" className="button">
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="container section section--tight">
        <div className="search-layout">
          <div>
            {hasQuery && (
              <div className="search-tools">
                <div className="chips" role="group" aria-label="Filter results">
                  <button type="button" className="chip" aria-pressed={!typeParam} onClick={() => setParams({ type: null })}>
                    All <span className="chip__count">{all.length}</span>
                  </button>
                  {TYPES.filter((t) => counts[t] > 0 || t === typeParam).map((t) => (
                    <button key={t} type="button" className="chip" aria-pressed={typeParam === t} onClick={() => setParams({ type: t })}>
                      {LABEL[t]} <span className="chip__count">{counts[t]}</span>
                    </button>
                  ))}
                </div>
                <span className="listing-bar__count" aria-live="polite">
                  <strong>{results.length}</strong> {results.length === 1 ? "result" : "results"}
                </span>
              </div>
            )}

            {q.trim() && live.total > live.products.length && (!typeParam || typeParam === "Product") && (
              <p className="small" style={{ marginBottom: 16 }}>
                Showing {live.products.length} of {live.total} items. <Link className="inline-link" href={`/shop?q=${encodeURIComponent(q)}`}>See every matching item in the shop</Link>
              </p>
            )}
            {hasQuery && results.length > 0 && (
              <ol className="results" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {results.map((r) => (
                  <li key={r.href}>
                    <Link href={r.href} className="result">
                      <span className="result__art">
                        {r.image ? (
                          <RemoteImage src={r.image} alt="" sizes="200px" />
                        ) : (
                          <Visual slug={r.href.startsWith("/journal/") ? r.href.slice(9) : r.slug} sizes="200px" tone={r.type === "Service" ? "maroon" : r.type === "Occasion" ? "forest" : "sand"} />
                        )}
                      </span>
                      <span>
                        <span className="result__type">{r.type === "Product" ? "Item" : r.type}</span>
                        <span className="result__title">
                          <Highlight text={r.title} query={q} />
                        </span>
                        <span className="result__text">{r.text}</span>
                      </span>
                      <ArrowRight className="result__go" size={20} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ol>
            )}

            {hasQuery && results.length === 0 && !live.isFetching && (
              <div className="empty">
                <SearchX className="empty__icon" strokeWidth={1} aria-hidden="true" />
                <h2>No matches for “{q}”.</h2>
                <p className="copy">Try a broader word, a different spelling (pooja / puja), or one of the popular searches. The team can also help you find a specific item.</p>
                <div className="actions">
                  <Link className="button" href="/contact">
                    Ask the store
                  </Link>
                  <Link className="button button--outline" href="/puja">
                    Browse puja
                  </Link>
                </div>
              </div>
            )}

            {!hasQuery && (
              <div style={{ display: "grid", gap: 48 }}>
                {[
                  { title: "Puja", items: pujaCategories.slice(0, 6), root: "/puja" },
                  { title: "Wedding", items: weddingCategories.slice(0, 6), root: "/wedding" },
                  { title: "Occasions", items: occasions, root: "/occasions" },
                ].map((g) => (
                  <div key={g.title}>
                    <div className="listing-bar" style={{ marginBottom: 20 }}>
                      <h2 className="h-sub">Browse {g.title.toLowerCase()}</h2>
                      <Link className="text-link" href={g.root}>
                        View all
                      </Link>
                    </div>
                    <div className="chips">
                      {g.items.map((c) => (
                        <Link key={c.slug} className="chip" href={`${g.root}/${c.slug}`}>
                          {c.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <aside className="search-aside" aria-label="Search suggestions">
            <div className="panel">
              <p className="eyebrow eyebrow--plain" style={{ marginBottom: 14 }}>
                Popular searches
              </p>
              <div className="chips">
                {POPULAR.map((t) => (
                  <Link key={t} className={`chip${q.toLowerCase() === t.toLowerCase() ? " chip--active" : ""}`} href={`/search?q=${encodeURIComponent(t)}`}>
                    {t}
                  </Link>
                ))}
              </div>
            </div>
            {recent.length > 0 && (
              <div className="panel">
                <p className="eyebrow eyebrow--plain" style={{ marginBottom: 10 }}>
                  Recently viewed
                </p>
                <div className="mega__links">
                  {recent.slice(0, 5).map((r) => (
                    <Link key={r.slug} href={r.href}>
                      {r.title} <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <div className="panel panel--sand">
              <p className="panel__title">Can’t find it?</p>
              <p className="small" style={{ marginBottom: 16 }}>
                The store carries more than is listed here. Ask the team about a specific item.
              </p>
              <Link className="text-link" href="/contact">
                Contact the store
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
