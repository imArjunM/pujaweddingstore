"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, UserRound, ShoppingBag, Menu, X, ArrowUpRight, ChevronDown, Heart, ArrowRight } from "lucide-react";
import { pujaCategories, weddingCategories, services, occasions, store, searchIndex, storeAccount } from "@/lib/content";
import { Photo } from "@/components/photo";
import { BagCount, SavedCount } from "@/components/client";
import { runSearch, Highlight } from "@/lib/search";

function Mark() {
  return (
    <svg className="brand__mark" viewBox="0 0 40 48" fill="none" aria-hidden="true">
      <path d="M5 42V22C5 12.6 11.7 5 20 5s15 7.6 15 17v20" stroke="currentColor" strokeWidth="1.5" />
      <path d="M11 42V24c0-5.8 4-10 9-10s9 4.2 9 10v18M4 42h32M15 33h10M20 29v12" stroke="currentColor" strokeWidth="1.2" />
      <path d="M17 28c0-2 3-5 3-5s3 3 3 5a3 3 0 1 1-6 0Z" fill="#B28A4A" />
    </svg>
  );
}

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Puja & Wedding Store home">
      <Mark />
      <span>
        <span className="brand__title">Puja &amp; Wedding</span>
        <span className="brand__sub">Store · Brampton</span>
      </span>
    </Link>
  );
}

type MenuKey = "puja" | "wedding" | null;

const megaContent = {
  puja: {
    first: { title: "The sacred", links: pujaCategories.slice(0, 6).map((c) => ({ label: c.title, href: `/puja/${c.slug}` })) },
    second: { title: "More to explore", links: pujaCategories.slice(6).map((c) => ({ label: c.title, href: `/puja/${c.slug}` })) },
    feature: { text: "A place for daily devotion.", href: "/puja", cta: "All puja collections", art: <Photo k="temple-prayer" sizes="400px" /> },
  },
  wedding: {
    first: { title: "The celebration", links: weddingCategories.map((c) => ({ label: c.title, href: `/wedding/${c.slug}` })) },
    second: { title: "Wedding services", links: services.slice(0, 7).map((c) => ({ label: c.title, href: `/services/${c.slug}` })) },
    feature: { text: "For moments meant to be remembered.", href: "/wedding", cta: "All wedding collections", art: <Photo k="mandap" sizes="400px" /> },
  },
};

export function SiteHeader() {
  const [menu, setMenu] = useState<MenuKey>(null);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const index = useMemo(() => searchIndex(), []);
  const suggestions = useMemo(() => (query.trim() ? runSearch(index, query).slice(0, 6) : []), [index, query]);

  useEffect(() => {
    setMenu(null);
    setDrawer(false);
    setSearch(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(null);
        setDrawer(false);
        setSearch(false);
      }
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement))) {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (search) inputRef.current?.focus();
  }, [search]);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  const isActive = (p: string) => pathname === p || pathname.startsWith(`${p}/`);
  const mega = menu ? megaContent[menu] : null;

  return (
    <>
      <div className="announce">
        <div className="container announce__inner">
          <span>A family tradition since 1945 · Now in Brampton, Ontario</span>
          <span className="announce__right">
            <a href={`tel:${store.phone.replaceAll(" ", "")}`}>{store.phone}</a>
            <Link href="/contact">Visit the store</Link>
          </span>
        </div>
      </div>
      <header className="header" onMouseLeave={() => setMenu(null)}>
        <div className="container header__inner">
          <Brand />
          <nav className="nav" aria-label="Main">
            {(["puja", "wedding"] as const).map((k) => (
              <button
                key={k}
                type="button"
                className="nav__item"
                aria-expanded={menu === k}
                aria-controls="mega-menu"
                aria-current={isActive(`/${k}`) ? "page" : undefined}
                onMouseEnter={() => {
                  setMenu(k);
                  setSearch(false);
                }}
                onClick={() => setMenu(menu === k ? null : k)}
              >
                Shop {k === "puja" ? "Puja" : "Wedding"} <ChevronDown size={14} aria-hidden="true" />
              </button>
            ))}
            {[
              ["/services", "Services"],
              ["/occasions", "Occasions"],
              ["/our-story", "Our Heritage"],
              ["/journal", "Journal"],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="nav__item" aria-current={isActive(href) ? "page" : undefined} onMouseEnter={() => setMenu(null)}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="header__tools">
            <button
              type="button"
              className="icon-btn"
              aria-label="Search"
              aria-expanded={search}
              onClick={() => {
                setSearch(!search);
                setMenu(null);
              }}
            >
              {search ? <X size={20} /> : <Search size={20} />}
            </button>
            <Link className="icon-btn hide-sm" href="/account?tab=saved" aria-label="Saved items">
              <Heart size={20} />
              <SavedCount />
            </Link>
            <Link className="icon-btn hide-sm" href="/account" aria-label="Account" aria-current={isActive("/account") ? "page" : undefined}>
              <UserRound size={20} />
            </Link>
            <Link className="icon-btn" href="/cart" aria-label="Bag">
              <ShoppingBag size={20} />
              <BagCount />
            </Link>
            <button type="button" className="icon-btn menu-toggle" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
              <Menu size={22} />
            </button>
          </div>
        </div>

        {mega && (
          <div className="mega" id="mega-menu">
            <div className="container mega__inner">
              {[mega.first, mega.second].map((col) => (
                <div key={col.title}>
                  <p className="mega__title">{col.title}</p>
                  <div className="mega__links">
                    {col.links.map((l) => (
                      <Link key={l.href} href={l.href} onClick={() => setMenu(null)}>
                        {l.label} <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
              <Link className="mega__feature" href={mega.feature.href} onClick={() => setMenu(null)}>
                <div className="mega__feature-art">{mega.feature.art}</div>
                <div className="mega__feature-body">
                  <p>{mega.feature.text}</p>
                  <span className="text-link">
                    {mega.feature.cta} <ArrowUpRight size={14} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        )}

        {search && (
          <div className="search-panel">
            <div className="container search-panel__inner">
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  router.push(`/search?q=${encodeURIComponent(query.trim())}`);
                  setSearch(false);
                }}
              >
                <label htmlFor="site-search" className="eyebrow">
                  Search the store
                </label>
                <div className="search-field">
                  <Search size={24} aria-hidden="true" />
                  <input id="site-search" ref={inputRef} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try “diya”, “garland” or “mandap”" autoComplete="off" />
                  <button type="submit" className="button button--sm">
                    Search
                  </button>
                </div>
                {suggestions.length > 0 && (
                  <div className="suggest">
                    {suggestions.map((s) => (
                      <Link key={s.href} href={s.href} onClick={() => setSearch(false)}>
                        <span className="suggest__type">{s.type}</span>
                        <span className="suggest__title">
                          <Highlight text={s.title} query={query} />
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
                {query.trim() && suggestions.length === 0 && <p className="small" style={{ marginTop: 16 }}>No quick matches — press Search to see all results.</p>}
              </form>
              <div>
                <p className="eyebrow eyebrow--plain" style={{ marginBottom: 14 }}>
                  Popular
                </p>
                <div className="chips">
                  {["Diwali", "Murti", "Garland", "Mandir", "Silver", "Mandap", "Rakhi", "Samagri"].map((t) => (
                    <Link key={t} className="chip" href={`/search?q=${encodeURIComponent(t)}`} onClick={() => setSearch(false)}>
                      {t}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {drawer && (
        <div className="drawer" onClick={(e) => e.target === e.currentTarget && setDrawer(false)}>
          <div className="drawer__panel" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="drawer__head">
              <Brand />
              <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => setDrawer(false)}>
                <X size={22} />
              </button>
            </div>
            <div className="drawer__body">
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  router.push(`/search?q=${encodeURIComponent(query.trim())}`);
                }}
              >
                <div className="search-field">
                  <Search size={20} aria-hidden="true" />
                  <input type="search" aria-label="Search the store" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the store" style={{ fontSize: 22 }} />
                </div>
              </form>
              <div>
                {[
                  { title: "Shop Puja", href: "/puja", items: pujaCategories, root: "/puja" },
                  { title: "Shop Wedding", href: "/wedding", items: weddingCategories, root: "/wedding" },
                  { title: "Occasions", href: "/occasions", items: occasions, root: "/occasions" },
                  { title: "Services", href: "/services", items: services, root: "/services" },
                ].map((g) => (
                  <details key={g.title}>
                    <summary>
                      {g.title} <ChevronDown size={18} aria-hidden="true" />
                    </summary>
                    <div className="drawer__sub">
                      <Link href={g.href} style={{ fontWeight: 700, color: "var(--maroon)", gridColumn: "1 / -1" }}>
                        View all {g.title.replace("Shop ", "").toLowerCase()} →
                      </Link>
                      {g.items.map((c) => (
                        <Link key={c.slug} href={`${g.root}/${c.slug}`}>
                          {c.title}
                        </Link>
                      ))}
                    </div>
                  </details>
                ))}
                {[
                  ["/our-story", "Our Heritage"],
                  ["/gallery", "Gallery"],
                  ["/journal", "Journal"],
                  ["/contact", "Visit & Contact"],
                ].map(([href, label]) => (
                  <Link key={href} href={href} className="drawer__link">
                    {label} <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                ))}
              </div>
              <div className="drawer__utility">
                <Link href="/account">
                  <UserRound size={20} /> Account
                </Link>
                <Link href="/account?tab=saved">
                  <Heart size={20} /> Saved
                </Link>
                <Link href="/cart">
                  <ShoppingBag size={20} /> Bag
                </Link>
              </div>
              <div style={{ height: 160 }}>
                <Photo k="marigold-garlands" sizes="400px" />
              </div>
              <p className="fine">
                {store.address}
                <br />
                <a href={`tel:${store.phone.replaceAll(" ", "")}`}>{store.phone}</a>
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__cta">
          <h2>Planning a puja, festival or wedding? We’d be glad to help.</h2>
          <div className="actions">
            <Link className="button button--light" href="/contact">
              Contact the store <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <a className="button button--ghost-light" href={store.mapUrl} target="_blank" rel="noreferrer">
              Get directions
            </a>
          </div>
        </div>
        <div className="footer__grid">
          <div>
            <Brand />
            <p className="footer__about">A family tradition in puja essentials, wedding collections and meaningful celebrations — carried forward since 1945.</p>
          </div>
          <div>
            <h3>Puja</h3>
            <div className="footer__links">
              {pujaCategories.slice(0, 6).map((c) => (
                <Link key={c.slug} href={`/puja/${c.slug}`}>
                  {c.title}
                </Link>
              ))}
              <Link href="/puja">View all</Link>
            </div>
          </div>
          <div>
            <h3>Wedding</h3>
            <div className="footer__links">
              {weddingCategories.slice(0, 5).map((c) => (
                <Link key={c.slug} href={`/wedding/${c.slug}`}>
                  {c.title}
                </Link>
              ))}
              <Link href="/services">Wedding services</Link>
              <Link href="/wedding">View all</Link>
            </div>
          </div>
          <div>
            <h3>Help</h3>
            <div className="footer__links">
              <Link href="/account">Your account</Link>
              <Link href="/cart">Your bag</Link>
              <Link href="/search">Search</Link>
              <a href={storeAccount.orders}>Order history</a>
              <Link href="/contact">Contact us</Link>
              <Link href="/journal">Journal</Link>
            </div>
          </div>
          <div>
            <h3>Visit</h3>
            <div className="footer__contact">
              <p>
                {store.addressLines.map((l) => (
                  <span key={l} style={{ display: "block" }}>
                    {l}
                  </span>
                ))}
              </p>
              <a href={`tel:${store.phone.replaceAll(" ", "")}`}>{store.phone}</a>
              <a href={`mailto:${store.email}`}>{store.email}</a>
            </div>
          </div>
        </div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} Puja &amp; Wedding Store · Brampton, Ontario</span>
          <nav aria-label="Footer">
            <Link href="/our-story">Our heritage</Link>
            <Link href="/gallery">Gallery</Link>
            <a href={`${store.site}/`}>Official online store ↗</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
