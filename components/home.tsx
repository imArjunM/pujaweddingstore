import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { heritage, store, type NavData } from "@/lib/content";
import { Motif, motifFor } from "@/components/art";
import { Photo, Visual } from "@/components/photo";
import { RemoteImage } from "@/components/remote-image";
import { articleMedia } from "@/lib/media";
import { LinkRow, ProductGrid, SectionHead } from "@/components/ui";
import type { ArticleSummary, ProductSummary } from "@/lib/types";

export function HomePage({ nav, featured, articles }: { nav: NavData; featured: ProductSummary[]; articles: ArticleSummary[] }) {
  const { puja: pujaCategories, wedding: weddingCategories, occasions, services } = nav;
  return (
    <main id="main">
      {/* Hero */}
      <section className="container hero">
        <div className="hero__copy">
          <span className="eyebrow">A family tradition · Brampton, Ontario</span>
          <h1 className="h-display">Where every tradition finds its expression.</h1>
          <p className="lede">From sacred puja essentials to carefully chosen wedding details — everything that makes life’s most meaningful occasions feel complete.</p>
          <div className="actions">
            <Link className="button" href="/puja">
              Shop puja <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <Link className="button button--outline" href="/wedding">
              Shop wedding
            </Link>
            <Link className="text-link" href="/our-story">
              Our story
            </Link>
          </div>
        </div>
        <div className="hero__art">
          <div className="frame">
            <div className="frame__inner">
              <Photo k="puja-thali" priority sizes="(max-width: 960px) 100vw, 56vw" position="58% 55%" />
            </div>
          </div>
          <span className="hero__stamp">SINCE 1945 · DELHI TO BRAMPTON</span>
          <span className="hero__caption">The art of devotion</span>
        </div>
      </section>

      {/* Facts strip */}
      <section className="facts" aria-label="About the store">
        <div className="container facts__inner">
          {[
            { m: "arch" as const, t: "Since 1945", s: "Four generations of family heritage" },
            { m: "temple" as const, t: "Puja essentials", s: "Murtis, mandirs, samagri & utensils" },
            { m: "garland" as const, t: "Wedding collections", s: "Garlands, silver & accessories" },
            { m: "mandap" as const, t: "Event services", s: "Planning, mandap & floral decor" },
          ].map((f) => (
            <div className="fact" key={f.t}>
              <Motif name={f.m} className="fact__icon" strokeWidth={4} />
              <div>
                <strong>{f.t}</strong>
                <span>{f.s}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Two journeys */}
      <section className="container section">
        <SectionHead
          eyebrow="Two ways to celebrate"
          title={
            <>
              Rooted in ritual.
              <br />
              Made for life’s occasions.
            </>
          }
          action={<p className="copy section-head__aside">For daily devotion, milestone ceremonies and family gatherings — explore the collections and services of Puja &amp; Wedding Store.</p>}
        />
        <div className="grid grid--2">
          {[
            { href: "/puja", art: <Photo k="temple-prayer" sizes="(max-width: 700px) 100vw, 50vw" />, eyebrow: "The sacred", title: "For moments of devotion.", text: "Murtis, home mandirs, pooja samagri and ritual essentials.", cta: "Shop puja" },
            { href: "/wedding", art: <Photo k="wedding-pheras" sizes="(max-width: 700px) 100vw, 50vw" />, eyebrow: "The celebration", title: "For moments remembered.", text: "Wedding garlands, silver, accessories and celebration services.", cta: "Shop wedding" },
          ].map((j) => (
            <Link href={j.href} className="journey" key={j.href}>
              <div className="journey__art">{j.art}</div>
              <div className="journey__body">
                <div>
                  <span className="eyebrow">{j.eyebrow}</span>
                  <h3 className="h-sub">{j.title}</h3>
                  <p className="small">{j.text}</p>
                </div>
                <span className="text-link">
                  {j.cta} <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="section bg-sand">
        <div className="container">
          <SectionHead
            eyebrow="Begin with what you need"
            title="Shop by category"
            copy="Familiar essentials and meaningful pieces from across the puja catalogue."
            action={
              <Link className="text-link" href="/puja">
                All {pujaCategories.length} categories <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            }
          />
          <div className="grid grid--4">
            {pujaCategories.slice(0, 8).map((c, i) => (
              <Link className="cat-card" href={`/puja/${c.slug}`} key={c.slug}>
                <div className="cat-card__top">
                  <Motif name={motifFor(c.slug)} className="cat-card__icon" strokeWidth={3.4} />
                  <span className="cat-card__num">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div>
                  <strong className="cat-card__title">{c.title}</strong>
                  <p className="cat-card__desc">{c.description}</p>
                </div>
                <span className="cat-card__more">
                  Explore <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Occasions */}
      <section className="container section">
        <div className="split">
          <div className="split__intro">
            <span className="eyebrow">Gather for the occasion</span>
            <h2 className="h-section">Shop by occasion</h2>
            <p className="copy">Collections arranged around the festivals and observances they help you prepare for.</p>
            <Link className="text-link" href="/occasions">
              All occasions <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="link-list">
            {occasions.map((o, i) => (
              <LinkRow key={o.slug} href={`/occasions/${o.slug}`} title={o.title} slug={o.slug} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="section bg-forest">
        <div className="container">
          <SectionHead
            eyebrow="Featured in store"
            title="Puja, thoughtfully gathered."
            copy="A few pieces chosen by the Brampton team, with live prices and stock."
            action={
              <Link className="text-link" href="/shop">
                Shop all <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            }
          />
          <ProductGrid products={featured} empty="New pieces are being added online. Visit the Brampton store to see the full range." />
        </div>
      </section>

      {/* Wedding feature */}
      <section className="container section">
        <div className="feature">
          <div className="feature__art">
            <Photo k="mandap" sizes="(max-width: 960px) 100vw, 55vw" />
          </div>
          <div className="feature__copy">
            <span className="eyebrow">The wedding collection</span>
            <h2 className="h-section">For moments meant to be remembered.</h2>
            <p className="copy">Garlands, wedding accessories, silver items, sweet boxes and flowers — details that each find their place in a celebration.</p>
            <div className="feature__list">
              {weddingCategories.slice(0, 5).map((w) => (
                <Link key={w.slug} className="chip" href={`/wedding/${w.slug}`}>
                  {w.title}
                </Link>
              ))}
            </div>
            <div className="actions">
              <Link className="button" href="/wedding">
                Explore wedding <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <Link className="text-link" href="/services">
                Wedding services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="section bg-maroon">
        <div className="container split">
          <div className="split__intro on-dark">
            <span className="eyebrow">From the first detail to the final flourish</span>
            <h2 className="h-section">Celebrations, beautifully brought to life.</h2>
            <p className="copy">Planning, themes, floral and mandap decoration, home decoration and religious events. Tell the team about your occasion and they’ll confirm what’s possible.</p>
            <div className="actions">
              <Link className="button button--light" href="/services">
                All {services.length} services <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="link-list">
            {services.slice(0, 8).map((s, i) => (
              <LinkRow key={s.slug} href={`/services/${s.slug}`} title={s.title} slug={s.slug} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Heritage */}
      <section className="container section">
        <SectionHead
          eyebrow="A legacy passed through generations"
          title="A story that began in 1945."
          action={
            <Link className="text-link" href="/our-story">
              Read our story <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          }
        />
        <div className="timeline">
          {heritage.map((x) => (
            <article className="timeline__item" key={x.year}>
              <div className="timeline__year">{x.year}</div>
              <span className="timeline__place">{x.place}</span>
              <h3 className="timeline__title">{x.title}</h3>
              <p className="timeline__text">{x.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Why */}
      <section className="section bg-sand">
        <div className="container">
          <SectionHead eyebrow="Why Puja & Wedding Store" title="Tradition, carried forward." copy="A family business with a long history in puja and wedding goods, now serving Brampton in store and online." />
          <div className="grid grid--4">
            {[
              { m: "arch" as const, t: "Family heritage", d: "A story that runs from Delhi Cantonment in 1945 to Brampton today." },
              { m: "lotus" as const, t: "Traditional know-how", d: "Ask the team what an item is called, or which one suits your ritual." },
              { m: "thali" as const, t: "A wide selection", d: "Puja, wedding, festival and home pieces gathered in one place." },
              { m: "mandap" as const, t: "Personal services", d: "Event and decoration services shaped around your occasion." },
            ].map((v) => (
              <div className="value-card" key={v.t}>
                <Motif name={v.m} className="value-card__icon" strokeWidth={4} />
                <h3>{v.t}</h3>
                <p className="small">{v.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Journal */}
      <section className="container section">
        <SectionHead
          eyebrow="From the journal"
          title="Notes for meaningful moments."
          action={
            <Link className="text-link" href="/journal">
              Visit the journal <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          }
        />
        <div className="grid grid--3">
          {articles.slice(0, 3).map((a) => (
            <Link className="article-card" href={`/journal/${a.slug}`} key={a.slug}>
              <div className="article-card__art">
                {a.coverImage ? <RemoteImage src={a.coverImage} alt="" sizes="(max-width: 700px) 100vw, 33vw" /> : <Visual k={articleMedia[a.slug] ?? "puja-thali"} sizes="(max-width: 700px) 100vw, 33vw" />}
              </div>
              <div className="article-card__body">
                <span className="article-card__meta">Guide · {Math.max(1, a.readTimeMinutes)} min read</span>
                <h3>{a.title}</h3>
                <p className="small">{a.dek}</p>
                <span className="cat-card__more">
                  Read <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Visit */}
      <section className="container section section--flush-top">
        <div className="visit">
          <div className="visit__copy">
            <span className="eyebrow">Come and see us</span>
            <h2 className="h-section">Visit the Brampton store.</h2>
            <p className="copy">See pieces in person, bring your list, or talk through a celebration with the team.</p>
            <div className="actions">
              <a className="button" href={store.mapUrl} target="_blank" rel="noreferrer">
                Get directions <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <Link className="text-link" href="/contact">
                Contact the store
              </Link>
            </div>
          </div>
          <div className="visit__details">
            <div className="visit__item visit__item--wide">
              <h3>Address</h3>
              <p>{store.address}</p>
            </div>
            <div className="visit__item">
              <h3>Call</h3>
              <a href={`tel:${store.phone.replaceAll(" ", "")}`}>{store.phone}</a>
            </div>
            <div className="visit__item">
              <h3>Email</h3>
              <a href={`mailto:${store.email}`} style={{ overflowWrap: "anywhere" }}>
                {store.email}
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
