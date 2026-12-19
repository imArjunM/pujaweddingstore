import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, MapPin, Phone, Mail, Info, Clock } from "lucide-react";
import { articles, featuredProducts, heritage, productsIn, sectionMeta, services, store, type Collection, type Section } from "@/lib/content";
import { Motif } from "@/components/art";
import { Photo, Visual } from "@/components/photo";
import { articleMedia } from "@/lib/media";
import { AddToBagButton, RecordRecent, SaveButton } from "@/components/client";
import { ContactForm } from "@/components/contact-form";
import { CollectionCard, PageHero, ProductCard, SectionHead } from "@/components/ui";
import type { ListItem } from "@/lib/store";

const sectionPages: Record<Section, { title: string; intro: string; eyebrow: string; art: React.ReactNode }> = {
  puja: { title: "The sacred", eyebrow: "Shop puja", intro: "Puja essentials for the home, festivals and daily devotion — murtis, mandirs, samagri, utensils and more.", art: <Photo k="lighting-diya" priority sizes="(max-width: 960px) 100vw, 40vw" position="50% 72%" /> },
  wedding: { title: "The celebration", eyebrow: "Shop wedding", intro: "Wedding collections for the rituals, gatherings and small details that bring families together.", art: <Photo k="wedding-pheras" priority sizes="(max-width: 960px) 100vw, 40vw" /> },
  occasions: { title: "Shop by occasion", eyebrow: "The festive calendar", intro: "Collections arranged around the observances and celebrations they help you prepare for.", art: <Photo k="diwali-diyas" priority sizes="(max-width: 960px) 100vw, 40vw" /> },
  services: { title: "Celebrations, brought to life.", eyebrow: "Wedding & event services", intro: "Event planning, decoration and ceremony services. Add the ones you need to an enquiry and the team will confirm availability and details.", art: <Photo k="mandap" priority sizes="(max-width: 960px) 100vw, 40vw" /> },
};

const otherPages: Record<string, { title: string; description: string }> = {
  "our-story": { title: "Our Heritage", description: "The family story behind Puja & Wedding Store, from Delhi Cantonment in 1945 to Brampton today." },
  contact: { title: "Visit & Contact", description: "Visit Puja & Wedding Store in Brampton, Ontario, or get in touch by phone or email." },
  gallery: { title: "Gallery", description: "An illustrated look at the wedding and religious event services offered by Puja & Wedding Store." },
  journal: { title: "Journal", description: "Guides to puja essentials, wedding preparation and the festival calendar." },
};

export async function generateStaticParams() {
  return [
    ...(Object.keys(sectionMeta) as Section[]).flatMap((s) => [{ slug: [s] }, ...sectionMeta[s].items.map((c) => ({ slug: [s, c.slug] }))]),
    ...Object.keys(otherPages).map((k) => ({ slug: [k] })),
    ...articles.map((a) => ({ slug: ["journal", a.slug] })),
  ];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const [root, child] = slug;
  if (slug.length === 1 && root in sectionPages) {
    const p = sectionPages[root as Section];
    return { title: `${p.eyebrow} — ${p.title}`, description: p.intro };
  }
  if (slug.length === 1 && otherPages[root]) return otherPages[root];
  if (root === "journal" && child) {
    const a = articles.find((x) => x.slug === child);
    if (a) return { title: a.title, description: a.dek };
  }
  if (slug.length === 2 && root in sectionMeta) {
    const item = sectionMeta[root as Section].items.find((c) => c.slug === child);
    if (item) return { title: item.title, description: item.description };
  }
  return { title: "Not found", robots: { index: false, follow: true } };
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const [root, child] = slug;
  if (slug.length === 1) {
    if (root in sectionPages) return <SectionIndex section={root as Section} />;
    if (root === "contact") return <ContactPage />;
    if (root === "our-story") return <StoryPage />;
    if (root === "gallery") return <GalleryPage />;
    if (root === "journal") return <JournalIndex />;
  }
  if (slug.length === 2) {
    if (root === "journal") return <ArticlePage slug={child} />;
    if (root in sectionMeta) {
      const item = sectionMeta[root as Section].items.find((c) => c.slug === child);
      if (item) return <CollectionDetail item={item} section={root as Section} />;
    }
  }
  notFound();
}

/* ---------------- Section index ---------------- */
function SectionIndex({ section }: { section: Section }) {
  const p = sectionPages[section];
  const items = sectionMeta[section].items;
  const tone = section === "services" ? "maroon" : section === "occasions" ? "forest" : "sand";
  return (
    <main id="main">
      <PageHero eyebrow={p.eyebrow} title={p.title} intro={p.intro} trail={[{ label: sectionMeta[section].label }]} art={p.art}>
        <div className="page-hero__meta">
          {(Object.keys(sectionMeta) as Section[])
            .filter((s) => s !== section)
            .map((s) => (
              <Link key={s} className="chip" href={`/${s}`}>
                {sectionMeta[s].label}
              </Link>
            ))}
        </div>
      </PageHero>
      <section className="container section section--tight">
        <div className="listing-bar">
          <span className="listing-bar__count">
            <strong>{items.length}</strong> {section === "services" ? "services listed by the store" : section === "occasions" ? "occasions" : "collections"}
          </span>
          <Link className="text-link" href={`/search?type=${section === "puja" ? "Puja" : section === "wedding" ? "Wedding" : section === "occasions" ? "Occasion" : "Service"}`}>
            Search within {sectionMeta[section].label.toLowerCase()}
          </Link>
        </div>
        <div className="grid grid--3 collection-grid-sm">
          {items.map((item, i) => (
            <CollectionCard key={item.slug} item={item} href={`/${section}/${item.slug}`} index={i} tone={tone} cta={section === "services" ? "Learn more" : "Explore"} />
          ))}
        </div>
      </section>

      {section === "puja" && (
        <section className="section bg-forest">
          <div className="container">
            <SectionHead eyebrow="From the official catalogue" title="A few pieces to begin with." copy="Price and availability are confirmed on the official store." />
            <div className="grid grid--3">
              {featuredProducts.map((pr) => (
                <ProductCard key={pr.slug} product={pr} />
              ))}
            </div>
          </div>
        </section>
      )}

      {section === "services" && <HowEnquiriesWork />}

      {(section === "wedding" || section === "occasions") && (
        <section className="section bg-sand">
          <div className="container split split--even">
            <div className="split__intro">
              <span className="eyebrow">{section === "wedding" ? "Planning a wedding?" : "Preparing for a festival?"}</span>
              <h2 className="h-section">{section === "wedding" ? "Let the team help with the details." : "Read the festival guide."}</h2>
              <p className="copy">{section === "wedding" ? "From mandap and floral decoration to invitations and transportation, the store lists services for every part of the celebration." : "Festival dates move each year. A short guide to planning ahead, restocking and caring for ritual pieces."}</p>
              <Link className="button" href={section === "wedding" ? "/services" : "/journal/festival-calendar"}>
                {section === "wedding" ? "Explore services" : "Read the guide"} <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div style={{ aspectRatio: "4 / 3", border: "1px solid var(--line)" }}>
              <Photo k={section === "wedding" ? "marigold-garlands" : "diya-brass"} sizes="(max-width: 960px) 100vw, 50vw" />
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

function HowEnquiriesWork() {
  return (
    <section className="section bg-sand">
      <div className="container">
        <SectionHead eyebrow="How it works" title="From first message to the day itself." />
        <div className="grid grid--3">
          {[
            { m: "calendar" as const, t: "1. Share your plans", d: "Add services to your bag and send your date, venue, guest numbers and any inspiration." },
            { m: "envelope" as const, t: "2. Hear back from the team", d: "The store confirms availability, options and pricing for your occasion directly." },
            { m: "mandap" as const, t: "3. Celebrate", d: "Details are agreed with the team ahead of the day, so you can focus on the occasion." },
          ].map((s) => (
            <div className="value-card" key={s.t}>
              <Motif name={s.m} className="value-card__icon" strokeWidth={4} />
              <h3>{s.t}</h3>
              <p className="small">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Collection / service detail ---------------- */
function CollectionDetail({ item, section }: { item: Collection; section: Section }) {
  const isService = section === "services";
  const listItem: ListItem = { slug: item.slug, title: item.title, category: isService ? "Service" : sectionMeta[section].label, href: `/${section}/${item.slug}`, kind: isService ? "service" : "collection", art: item.slug };
  const products = productsIn(item.slug);
  const siblings = sectionMeta[section].items.filter((c) => c.slug !== item.slug).slice(0, 4);
  const tone = isService ? "maroon" : section === "occasions" ? "forest" : "sand";
  const enquiry = `mailto:${store.email}?subject=${encodeURIComponent(`${item.title} enquiry`)}&body=${encodeURIComponent(`Hello,\n\nI’d like to ask about ${item.title}.\n\nEvent date:\nVenue or area:\nApprox. guests:\n\nThank you.`)}`;

  return (
    <main id="main">
      <RecordRecent item={listItem} />
      <PageHero eyebrow={isService ? "Service" : sectionMeta[section].label} title={item.title} intro={item.description} trail={[{ label: sectionMeta[section].label, href: `/${section}` }, { label: item.title }]} art={<Visual slug={item.slug} tone={tone} label={`Illustration for ${item.title}`} priority sizes="(max-width: 960px) 100vw, 40vw" />}>
        <div className="actions" style={{ marginTop: 28 }}>
          {isService ? (
            <>
              <AddToBagButton item={listItem} />
              <a className="button button--outline" href={enquiry}>
                <Mail size={16} aria-hidden="true" /> Email now
              </a>
            </>
          ) : (
            <>
              <a className="button" href={`${store.site}/product-category/${item.slug}/`} target="_blank" rel="noreferrer">
                Shop on official store <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <SaveButton item={listItem} variant="button" />
            </>
          )}
        </div>
      </PageHero>

      {products.length > 0 && (
        <section className="container section section--tight">
          <SectionHead eyebrow="In this collection" title="Featured pieces" />
          <div className="grid grid--3">
            {products.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}

      <section className={`container section${products.length ? " section--flush-top" : " section--tight"}`}>
        <div className="detail">
          <div className="detail__copy">
            <span className="eyebrow">{isService ? "Plan with the team" : "How to shop this collection"}</span>
            <h2 className="h-section">{isService ? "Tell us what you’re planning." : "Find the right piece for your occasion."}</h2>
            <p className="copy">
              {isService
                ? `The store lists ${item.title.toLowerCase()} among its services. Share your date, location and ideas, and the team will confirm availability, options and pricing.`
                : `The full ${item.title} range — with current prices, sizes and stock — lives on the official store. Browse it there, or visit Brampton to see pieces in person.`}
            </p>
            <ol className="steps">
              {(isService
                ? ["Add this service to your bag, together with any others you need.", "Fill in your event details and email the enquiry from your bag.", "The team replies to confirm availability and next steps."]
                : ["Open the collection on the official store to see every piece.", "Add what you need to your cart there and check out securely.", "Questions? Call or email the store before you order."]
              ).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
          <div className="panel panel--sand" style={{ display: "grid", gap: 18 }}>
            <p className="panel__title">{isService ? "Speak with the store" : "Prefer to ask first?"}</p>
            <a className="contact-card" style={{ background: "var(--paper)", padding: 18 }} href={`tel:${store.phone.replaceAll(" ", "")}`}>
              <Phone size={20} aria-hidden="true" />
              <span>
                <span className="eyebrow eyebrow--plain" style={{ display: "block", marginBottom: 4 }}>
                  Call
                </span>
                <span style={{ font: "500 21px/1.2 var(--font-display)", color: "var(--maroon)" }}>{store.phone}</span>
              </span>
            </a>
            <a className="contact-card" style={{ background: "var(--paper)", padding: 18 }} href={isService ? enquiry : `mailto:${store.email}?subject=${encodeURIComponent(`${item.title} question`)}`}>
              <Mail size={20} aria-hidden="true" />
              <span>
                <span className="eyebrow eyebrow--plain" style={{ display: "block", marginBottom: 4 }}>
                  Email
                </span>
                <span style={{ font: "500 21px/1.2 var(--font-display)", color: "var(--maroon)", wordBreak: "break-all" }}>{store.email}</span>
              </span>
            </a>
            <div className="note">
              <Info size={16} aria-hidden="true" />
              <span>{isService ? "Service photographs and packages are shared by the team on request." : "Prices and stock are confirmed on the official store at checkout."}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-sand">
        <div className="container">
          <SectionHead
            eyebrow="Continue exploring"
            title={`More ${isService ? "services" : section === "occasions" ? "occasions" : `${sectionMeta[section].label.toLowerCase()} collections`}`}
            action={
              <Link className="text-link" href={`/${section}`}>
                View all <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            }
          />
          <div className="grid grid--4 collection-grid-sm">
            {siblings.map((s) => (
              <CollectionCard key={s.slug} item={s} href={`/${section}/${s.slug}`} tone="paper" heading="h3" />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

/* ---------------- Contact ---------------- */
function ContactPage() {
  return (
    <main id="main">
      <PageHero eyebrow="Visit & contact" title="We’d be glad to help." intro="For product, wedding service and store enquiries, speak with the Puja & Wedding Store team in Brampton." trail={[{ label: "Contact" }]} />
      <section className="container section section--tight">
        <div className="contact">
          <div className="contact__cards">
            <div className="contact-card">
              <MapPin size={24} aria-hidden="true" />
              <div>
                <h2>Visit</h2>
                <p>
                  {store.addressLines.map((l) => (
                    <span key={l} style={{ display: "block" }}>
                      {l}
                    </span>
                  ))}
                </p>
                <a className="text-link" style={{ marginTop: 14, font: "600 13px/1.3 var(--font-body)" }} href={store.mapUrl} target="_blank" rel="noreferrer">
                  Get directions <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>
            <a className="contact-card" href={`tel:${store.phone.replaceAll(" ", "")}`}>
              <Phone size={24} aria-hidden="true" />
              <div>
                <h2>Call</h2>
                <p>{store.phone}</p>
              </div>
            </a>
            <a className="contact-card" href={`mailto:${store.email}`}>
              <Mail size={24} aria-hidden="true" />
              <div>
                <h2>Email</h2>
                <p style={{ wordBreak: "break-all" }}>{store.email}</p>
              </div>
            </a>
            <div className="contact-card">
              <Clock size={24} aria-hidden="true" />
              <div>
                <h2>Opening hours</h2>
                <p className="small" style={{ font: "400 15px/1.6 var(--font-body)" }}>
                  Please call ahead to confirm current hours before visiting.
                </p>
              </div>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
      <section className="section bg-sand">
        <div className="container split split--even">
          <div className="split__intro">
            <span className="eyebrow">Planning an event?</span>
            <h2 className="h-section">Build an enquiry in a few minutes.</h2>
            <p className="copy">Add the services you need to your bag, then send your date, venue and guest numbers in one message.</p>
            <Link className="button" href="/services">
              Browse services <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div style={{ aspectRatio: "4 / 3", border: "1px solid var(--line)" }}>
            <Photo k="wedding-hands" sizes="(max-width: 960px) 100vw, 50vw" />
          </div>
        </div>
      </section>
    </main>
  );
}

/* ---------------- Story ---------------- */
function StoryPage() {
  return (
    <main id="main">
      <PageHero eyebrow="Our heritage" title="A legacy passed through generations." intro="The story of Puja & Wedding Store begins in Delhi Cantonment and continues today in Brampton, Ontario." trail={[{ label: "Our heritage" }]} art={<Photo k="temple-prayer" priority sizes="(max-width: 960px) 100vw, 40vw" />} />
      <section className="container section">
        <div className="story-intro">
          <p className="story-quote">“Old roots, modern needs — traditions, thoughtfully celebrated.”</p>
          <div>
            <p className="copy" style={{ marginBottom: 16 }}>
              The store’s history runs through Nirmal Book Depot in Delhi, a wedding-focused business in North America, and Puja Wedding Store, established in Brampton by Raman Singh.
            </p>
            <p className="copy">Today the business brings together puja goods, wedding products and event services — carrying a family history forward while serving the needs of families now. The milestones below follow the account published on the official store website.</p>
          </div>
        </div>
      </section>
      <section className="section bg-sand">
        <div className="container">
          <SectionHead eyebrow="Milestones" title="From Delhi to Brampton." />
          <div className="vtimeline">
            {heritage.map((x) => (
              <article className="vtimeline__item" key={x.year}>
                <div className="vtimeline__year">{x.year}</div>
                <div className="vtimeline__line" aria-hidden="true" />
                <div className="vtimeline__card">
                  <span className="timeline__place" style={{ marginTop: 6 }}>
                    {x.place}
                  </span>
                  <h3>{x.title}</h3>
                  <p className="copy">{x.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="container section">
        <div className="grid grid--3">
          {[
            { m: "temple" as const, t: "Puja essentials", d: "Murtis, mandirs, samagri and utensils for daily devotion.", href: "/puja" },
            { m: "garland" as const, t: "Wedding collections", d: "Garlands, silver, accessories and sweet boxes.", href: "/wedding" },
            { m: "mandap" as const, t: "Event services", d: "Planning, decoration and ceremony services.", href: "/services" },
          ].map((v) => (
            <Link href={v.href} className="value-card" key={v.t}>
              <Motif name={v.m} className="value-card__icon" strokeWidth={4} />
              <h3>{v.t}</h3>
              <p className="small">{v.d}</p>
              <span className="cat-card__more">
                Explore <ArrowUpRight size={14} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

/* ---------------- Gallery ---------------- */
function GalleryPage() {
  const tones = ["maroon", "sand", "forest", "paper", "sand", "maroon"] as const;
  return (
    <main id="main">
      <PageHero eyebrow="Gallery" title="A sense of the celebration." intro="A look at the wedding and event services listed by the store. Photographs of real events are shared by the team on request." trail={[{ label: "Gallery" }]} />
      <section className="container section section--tight">
        <div className="gallery">
          {services.slice(0, 12).map((s, i) => (
            <Link href={`/services/${s.slug}`} className="gallery__item" key={s.slug}>
              <div className="gallery__art">
                <Visual slug={s.slug} tone={tones[i % tones.length]} label={`Illustration for ${s.title}`} sizes="(max-width: 700px) 100vw, 60vw" />
              </div>
              <div className="gallery__cap">
                <strong>{s.title}</strong>
                <ArrowUpRight size={18} aria-hidden="true" color="var(--maroon)" />
              </div>
            </Link>
          ))}
        </div>
        <div className="note" style={{ marginTop: 32 }}>
          <Info size={16} aria-hidden="true" />
          <span>Images are illustrative and not photographs of client events. Ask the team for photos of past work.</span>
        </div>
      </section>
    </main>
  );
}

/* ---------------- Journal ---------------- */
function JournalIndex() {
  const [lead, ...rest] = articles;
  return (
    <main id="main">
      <PageHero eyebrow="Journal" title="Notes for meaningful moments." intro="Practical guides to puja essentials, wedding preparation and the festival calendar." trail={[{ label: "Journal" }]} />
      <section className="container section section--tight">
        <Link href={`/journal/${lead.slug}`} className="feature" style={{ marginBottom: "var(--gap)" }}>
          <div className="feature__art">
            <Photo k="puja-thali" sizes="(max-width: 960px) 100vw, 55vw" />
          </div>
          <div className="feature__copy">
            <span className="eyebrow">Guide · {lead.readTime}</span>
            <h2 className="h-section">{lead.title}</h2>
            <p className="copy">{lead.dek}</p>
            <span className="text-link" style={{ alignSelf: "flex-start" }}>
              Read the guide <ArrowUpRight size={14} aria-hidden="true" />
            </span>
          </div>
        </Link>
        <div className="grid grid--2">
          {rest.map((a) => (
            <Link className="article-card" href={`/journal/${a.slug}`} key={a.slug}>
              <div className="article-card__art">
                <Visual k={articleMedia[a.slug]} sizes="(max-width: 700px) 100vw, 50vw" />
              </div>
              <div className="article-card__body">
                <span className="article-card__meta">Guide · {a.readTime}</span>
                <h3>{a.title}</h3>
                <p className="small">{a.dek}</p>
                <span className="cat-card__more">
                  Read <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

function ArticlePage({ slug }: { slug: string }) {
  const a = articles.find((x) => x.slug === slug);
  if (!a) notFound();
  const others = articles.filter((x) => x.slug !== a.slug);
  return (
    <main id="main">
      <PageHero eyebrow={`Guide · ${a.readTime}`} title={a.title} intro={a.dek} trail={[{ label: "Journal", href: "/journal" }, { label: a.title }]} art={<Photo k={articleMedia[a.slug]} priority sizes="(max-width: 960px) 100vw, 40vw" />} />
      <section className="container section section--tight">
        <div className="article">
          <article className="article__body">
            {a.body.map((b) => (
              <section key={b.heading}>
                <h2>{b.heading}</h2>
                <p>{b.text}</p>
                {b.list && (
                  <ul>
                    {b.list.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </article>
          <aside className="article__aside">
            <div className="panel">
              <p className="eyebrow eyebrow--plain" style={{ marginBottom: 12 }}>
                Shop this guide
              </p>
              <div className="mega__links">
                {a.related.map((r) => (
                  <Link key={r.href} href={r.href}>
                    {r.label} <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
            <div className="panel panel--sand">
              <p className="panel__title">Questions?</p>
              <p className="small" style={{ marginBottom: 14 }}>
                The Brampton team can help you find the right items.
              </p>
              <Link className="text-link" href="/contact">
                Contact the store
              </Link>
            </div>
          </aside>
        </div>
      </section>
      <section className="section bg-sand">
        <div className="container">
          <SectionHead eyebrow="Keep reading" title="More from the journal" />
          <div className="grid grid--2">
            {others.map((o) => (
              <Link className="article-card" href={`/journal/${o.slug}`} key={o.slug}>
                <div className="article-card__art">
                  <Photo k={articleMedia[o.slug]} sizes="(max-width: 700px) 100vw, 50vw" />
                </div>
                <div className="article-card__body">
                  <span className="article-card__meta">Guide · {o.readTime}</span>
                  <h3>{o.title}</h3>
                  <p className="small">{o.dek}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export const dynamicParams = false;
