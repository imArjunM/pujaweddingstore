"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowUpRight, Heart, History, LayoutGrid, Package, MapPin, UserRound, KeyRound, ShoppingBag, LifeBuoy, Info } from "lucide-react";
import { Photo, Visual } from "@/components/photo";
import { AddToBagButton } from "@/components/client";
import { lists, useList, type ListItem } from "@/lib/store";
import { store, storeAccount } from "@/lib/content";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "saved", label: "Saved items", icon: Heart },
  { id: "recent", label: "Recently viewed", icon: History },
  { id: "orders", label: "Orders & details", icon: Package },
  { id: "help", label: "Help", icon: LifeBuoy },
] as const;
type TabId = (typeof TABS)[number]["id"];

function MiniCard({ item, actions }: { item: ListItem; actions: ReactNode }) {
  return (
    <div className="mini-card">
      <Link href={item.href} className="mini-card__art" tabIndex={-1} aria-hidden="true">
        <Visual slug={item.art} tone="paper" sizes="240px" />
      </Link>
      <div className="mini-card__body">
        <span className="cart-item__cat">{item.category}</span>
        <Link href={item.href}>
          <strong>{item.title}</strong>
        </Link>
        <div className="mini-card__row">{actions}</div>
      </div>
    </div>
  );
}

function Empty({ icon, title, text, href, cta }: { icon: ReactNode; title: string; text: string; href: string; cta: string }) {
  return (
    <div className="empty">
      {icon}
      <h3>{title}</h3>
      <p className="copy">{text}</p>
      <div className="actions">
        <Link className="button" href={href}>
          {cta} <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

function Tile({ href, icon, title, text, external }: { href: string; icon: ReactNode; title: string; text: string; external?: boolean }) {
  const inner = (
    <>
      {icon}
      <h3>{title}</h3>
      <p>{text}</p>
      <span className="tile__go">
        {external ? "Open on official store" : "Open"} <ArrowUpRight size={14} aria-hidden="true" />
      </span>
    </>
  );
  return external ? (
    <a className="tile" href={href}>
      {inner}
    </a>
  ) : (
    <Link className="tile" href={href}>
      {inner}
    </Link>
  );
}

export default function AccountView() {
  const params = useSearchParams();
  const router = useRouter();
  const raw = params.get("tab");
  const tab: TabId = TABS.some((t) => t.id === raw) ? (raw as TabId) : "overview";
  const saved = useList("saved");
  const recent = useList("recent");
  const bag = useList("bag");
  const counts: Partial<Record<TabId, number>> = { saved: saved.length, recent: recent.length };
  const go = (id: TabId) => router.replace(id === "overview" ? "/account" : `/account?tab=${id}`, { scroll: false });

  return (
    <div className="account">
      <aside className="account__side">
        <nav className="account__nav" aria-label="Account sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" aria-current={tab === t.id ? "true" : undefined} onClick={() => go(t.id)}>
              <t.icon size={18} aria-hidden="true" /> {t.label}
              {counts[t.id] ? <span className="count">{counts[t.id]}</span> : null}
            </button>
          ))}
        </nav>
        <div className="note">
          <Info size={16} aria-hidden="true" />
          <span>Saved and recently viewed items are kept in this browser. Orders and account details live on the official store.</span>
        </div>
      </aside>

      <div>
        {tab === "overview" && (
          <div style={{ display: "grid", gap: 40 }}>
            <div className="signin">
              <div className="signin__main">
                <span className="eyebrow">Your account</span>
                <h2 className="h-sub">Sign in to see your orders.</h2>
                <p className="copy">Accounts, orders, addresses and payments are managed securely on the official Puja &amp; Wedding Store website. Sign in there with your email and password.</p>
                <div className="actions">
                  <a className="button" href={storeAccount.home}>
                    <UserRound size={16} aria-hidden="true" /> Sign in
                  </a>
                  <a className="button button--outline" href={storeAccount.home}>
                    Create an account
                  </a>
                </div>
                <a className="inline-link small" href={storeAccount.lostPassword}>
                  Forgotten your password?
                </a>
              </div>
              <div className="signin__art">
                <Photo k="puja-thali" sizes="(max-width: 960px) 100vw, 40vw" />
              </div>
            </div>

            <div>
              <h2 className="h-sub" style={{ marginBottom: 20 }}>
                At a glance
              </h2>
              <div className="tiles">
                <Tile href="/account?tab=saved" icon={<Heart size={28} strokeWidth={1.4} />} title={`Saved · ${saved.length}`} text="Pieces and services you’ve kept for later." />
                <Tile href="/cart" icon={<ShoppingBag size={28} strokeWidth={1.4} />} title={`Bag · ${bag.reduce((s, i) => s + (i.qty ?? 1), 0)}`} text="Items and service enquiries ready to review." />
                <Tile href="/account?tab=recent" icon={<History size={28} strokeWidth={1.4} />} title={`Viewed · ${recent.length}`} text="Pick up where you left off." />
                <Tile external href={storeAccount.orders} icon={<Package size={28} strokeWidth={1.4} />} title="Orders" text="Track and review past orders." />
                <Tile external href={storeAccount.addresses} icon={<MapPin size={28} strokeWidth={1.4} />} title="Addresses" text="Billing and delivery addresses." />
                <Tile external href={storeAccount.details} icon={<KeyRound size={28} strokeWidth={1.4} />} title="Account details" text="Name, email and password." />
              </div>
            </div>

            {recent.length > 0 && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16, marginBottom: 20 }}>
                  <h2 className="h-sub">Recently viewed</h2>
                  <button type="button" className="text-link" onClick={() => go("recent")}>
                    See all
                  </button>
                </div>
                <div className="mini-grid">
                  {recent.slice(0, 3).map((i) => (
                    <MiniCard key={i.slug} item={i} actions={<Link href={i.href}>View</Link>} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "saved" && (
          <section aria-labelledby="saved-h">
            <div className="listing-bar">
              <h2 id="saved-h" className="h-sub">
                Saved items
              </h2>
              {saved.length > 0 && (
                <button type="button" className="text-link" onClick={() => lists.clear("saved")}>
                  Clear all
                </button>
              )}
            </div>
            {saved.length === 0 ? (
              <Empty icon={<Heart className="empty__icon" strokeWidth={1} aria-hidden="true" />} title="Nothing saved yet." text="Tap the heart on any piece, collection or service to keep it here." href="/puja" cta="Start browsing" />
            ) : (
              <div className="mini-grid">
                {saved.map((i) => (
                  <MiniCard
                    key={i.slug}
                    item={i}
                    actions={
                      <>
                        {i.kind === "collection" ? <Link href={i.href}>Open collection</Link> : <AddToBagButton item={i} size="sm" />}
                        <button type="button" onClick={() => lists.remove("saved", i.slug)}>
                          Remove
                        </button>
                      </>
                    }
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {tab === "recent" && (
          <section aria-labelledby="recent-h">
            <div className="listing-bar">
              <h2 id="recent-h" className="h-sub">
                Recently viewed
              </h2>
              {recent.length > 0 && (
                <button type="button" className="text-link" onClick={() => lists.clear("recent")}>
                  Clear history
                </button>
              )}
            </div>
            {recent.length === 0 ? (
              <Empty icon={<History className="empty__icon" strokeWidth={1} aria-hidden="true" />} title="No history yet." text="Collections, items and services you open will appear here." href="/occasions" cta="Explore occasions" />
            ) : (
              <div className="mini-grid">
                {recent.map((i) => (
                  <MiniCard key={i.slug} item={i} actions={<Link href={i.href}>View again</Link>} />
                ))}
              </div>
            )}
          </section>
        )}

        {tab === "orders" && (
          <section aria-labelledby="orders-h" style={{ display: "grid", gap: 28 }}>
            <div>
              <h2 id="orders-h" className="h-sub" style={{ marginBottom: 10 }}>
                Orders &amp; account details
              </h2>
              <p className="copy">Orders placed online are stored with your account on the official store. Sign in there to view them.</p>
            </div>
            <div className="tiles">
              <Tile external href={storeAccount.orders} icon={<Package size={28} strokeWidth={1.4} />} title="Order history" text="Status and details of your orders." />
              <Tile external href={storeAccount.addresses} icon={<MapPin size={28} strokeWidth={1.4} />} title="Addresses" text="Update billing and delivery addresses." />
              <Tile external href={storeAccount.details} icon={<KeyRound size={28} strokeWidth={1.4} />} title="Account details" text="Change your name, email or password." />
            </div>
            <div className="panel panel--sand">
              <p className="panel__title">Ordered in store?</p>
              <p className="small" style={{ marginBottom: 16 }}>
                For orders placed at the Brampton store or by phone, contact the team directly with your name and order date.
              </p>
              <div className="actions">
                <a className="button button--sm" href={`tel:${store.phone.replaceAll(" ", "")}`}>
                  Call {store.phone}
                </a>
                <a className="text-link" href={`mailto:${store.email}?subject=${encodeURIComponent("Question about my order")}`}>
                  Email the store
                </a>
              </div>
            </div>
          </section>
        )}

        {tab === "help" && (
          <section aria-labelledby="help-h">
            <h2 id="help-h" className="h-sub" style={{ marginBottom: 20 }}>
              Help
            </h2>
            <div className="info-list" style={{ marginTop: 0 }}>
              {[
                ["How do I place an order?", "Add items to your bag here, then continue to the official store to add them to its cart and check out. Payment is handled there."],
                ["Where can I see prices and stock?", "Current prices and availability are shown on each item’s page on the official store, and confirmed at checkout."],
                ["How do service enquiries work?", "Add services to your bag, fill in your date and details, and email the enquiry. The team will reply to confirm availability and pricing."],
                ["Why are my saved items missing?", "Saved items and history are stored in this browser. Clearing browser data, or using another device, starts a fresh list."],
                ["Can I visit the store?", `Yes — the store is at ${store.address}. Call ahead on ${store.phone} if you’re looking for something specific.`],
              ].map(([q, a]) => (
                <details key={q}>
                  <summary>
                    {q} <span aria-hidden="true" style={{ fontSize: 26, lineHeight: 1 }}>+</span>
                  </summary>
                  <div>{a}</div>
                </details>
              ))}
            </div>
            <div className="actions" style={{ marginTop: 28 }}>
              <Link className="button" href="/contact">
                Contact the store <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
