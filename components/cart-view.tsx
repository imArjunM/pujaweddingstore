"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Info, Minus, Plus, ShoppingBag, Mail, Lock } from "lucide-react";
import { Visual } from "@/components/photo";
import { toast } from "@/components/client";
import { lists, useList, type ListItem } from "@/lib/store";
import { featuredProducts, services, store, storeAccount } from "@/lib/content";
import { ProductCard } from "@/components/ui";

function officialHref(item: ListItem) {
  return featuredProducts.find((p) => p.slug === item.slug)?.href ?? store.site;
}

function Item({ item }: { item: ListItem }) {
  const qty = item.qty ?? 1;
  const isProduct = item.kind === "product";
  return (
    <li className="cart-item">
      <Link href={item.href} className="cart-item__art" aria-hidden="true" tabIndex={-1}>
        <Visual slug={item.art} tone="paper" sizes="240px" />
      </Link>
      <div>
        <span className="cart-item__cat">{item.category}</span>
        <Link href={item.href} className="cart-item__title">
          {item.title}
        </Link>
        <p className="cart-item__meta">{isProduct ? "Price confirmed on the official store" : "Availability and pricing confirmed by the team"}</p>
        <div className="cart-item__links">
          {isProduct && (
            <a href={officialHref(item)} target="_blank" rel="noreferrer">
              Open on official store ↗
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              lists.add("saved", item);
              lists.remove("bag", item.slug);
              toast(`Moved “${item.title}” to saved`, "/account?tab=saved", "View saved");
            }}
          >
            Save for later
          </button>
          <button type="button" onClick={() => lists.remove("bag", item.slug)}>
            Remove
          </button>
        </div>
      </div>
      {isProduct && (
        <div className="cart-item__side">
          <div className="qty" role="group" aria-label={`Quantity for ${item.title}`}>
            <button type="button" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => lists.setQty(item.slug, qty - 1)}>
              <Minus size={16} />
            </button>
            <output aria-live="polite">{qty}</output>
            <button type="button" aria-label="Increase quantity" onClick={() => lists.setQty(item.slug, qty + 1)}>
              <Plus size={16} />
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function CartView() {
  const bag = useList("bag");
  const products = bag.filter((i) => i.kind === "product");
  const enquiries = bag.filter((i) => i.kind !== "product");
  const units = products.reduce((s, i) => s + (i.qty ?? 1), 0);
  const [form, setForm] = useState({ name: "", phone: "", date: "", guests: "", location: "", note: "" });

  const productLines = products.map((p) => `• ${p.title} × ${p.qty ?? 1} — ${officialHref(p)}`).join("\n");
  const orderMail = `mailto:${store.email}?subject=${encodeURIComponent("Order enquiry from the website")}&body=${encodeURIComponent(`Hello,\n\nI’d like to ask about the following items:\n\n${productLines}\n\nThank you.`)}`;
  const enquiryMail = `mailto:${store.email}?subject=${encodeURIComponent(`Service enquiry${form.date ? ` – ${form.date}` : ""}`)}&body=${encodeURIComponent(
    `Hello,\n\nI’d like to enquire about:\n${enquiries.map((e) => `• ${e.title}`).join("\n")}\n\nName: ${form.name}\nPhone: ${form.phone}\nEvent date: ${form.date}\nGuests: ${form.guests}\nLocation: ${form.location}\n\n${form.note}\n`,
  )}`;

  if (bag.length === 0)
    return (
      <>
        <div className="empty">
          <ShoppingBag className="empty__icon" strokeWidth={1} aria-hidden="true" />
          <h2>Your bag is empty.</h2>
          <p className="copy">Add pieces from the catalogue, or add services to build an enquiry for your celebration.</p>
          <div className="actions">
            <Link className="button" href="/puja">
              Shop puja <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <Link className="button button--outline" href="/services">
              Browse services
            </Link>
          </div>
        </div>
        <div style={{ marginTop: 64 }}>
          <span className="eyebrow">You might like</span>
          <h2 className="h-sub" style={{ margin: "12px 0 28px" }}>
            From the catalogue
          </h2>
          <div className="grid grid--3">
            {featuredProducts.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </>
    );

  return (
    <div className="cart">
      <div>
        {products.length > 0 && (
          <section className="cart__group" aria-labelledby="bag-items">
            <div className="cart__group-head">
              <h2 id="bag-items">Items</h2>
              <span className="small">
                {units} {units === 1 ? "item" : "items"}
              </span>
            </div>
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {products.map((i) => (
                <Item key={i.slug} item={i} />
              ))}
            </ul>
          </section>
        )}

        {enquiries.length > 0 && (
          <section className="cart__group" aria-labelledby="bag-enquiries">
            <div className="cart__group-head">
              <h2 id="bag-enquiries">Service enquiry</h2>
              <span className="small">
                {enquiries.length} {enquiries.length === 1 ? "service" : "services"}
              </span>
            </div>
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {enquiries.map((i) => (
                <Item key={i.slug} item={i} />
              ))}
            </ul>
            <div className="panel panel--sand" style={{ marginTop: 28 }}>
              <p className="panel__title">Tell us about your occasion</p>
              <p className="small" style={{ marginBottom: 20 }}>
                These details are added to an email addressed to the store, which opens in your email app for you to review and send.
              </p>
              <div className="form-grid">
                {(
                  [
                    ["name", "Your name", "text", "name"],
                    ["phone", "Phone", "tel", "tel"],
                    ["date", "Event date", "date", "off"],
                    ["guests", "Approx. guests", "number", "off"],
                  ] as const
                ).map(([k, label, type, ac]) => (
                  <div className="field" key={k}>
                    <label htmlFor={`f-${k}`}>{label}</label>
                    <input id={`f-${k}`} type={type} autoComplete={ac} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
                  </div>
                ))}
                <div className="field field--wide">
                  <label htmlFor="f-location">Venue or area</label>
                  <input id="f-location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                </div>
                <div className="field field--wide">
                  <label htmlFor="f-note">Anything else</label>
                  <textarea id="f-note" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Colours, themes, photos you like, timings…" />
                </div>
              </div>
              <div className="actions" style={{ marginTop: 20 }}>
                <a className="button" href={enquiryMail}>
                  <Mail size={16} aria-hidden="true" /> Email this enquiry
                </a>
                <Link className="text-link" href="/services">
                  Add another service
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>

      <aside className="summary" aria-label="Bag summary">
        <div className="panel">
          <p className="panel__title">Summary</p>
          <div className="summary__rows">
            <div className="summary__row">
              <span>Items</span>
              <span>{units}</span>
            </div>
            <div className="summary__row">
              <span>Service enquiries</span>
              <span>{enquiries.length}</span>
            </div>
            <div className="summary__row summary__row--muted">
              <span>Prices, tax &amp; delivery</span>
              <span>At checkout</span>
            </div>
          </div>
          {products.length > 0 ? (
            <div style={{ display: "grid", gap: 16, marginTop: 20 }}>
              <p className="fine" style={{ display: "flex", gap: 8 }}>
                <Lock size={15} aria-hidden="true" style={{ flex: "none", marginTop: 3 }} /> Checkout, payment and orders are handled securely on the official store.
              </p>
              <ol className="steps">
                <li>Open each item on the official store and add it to the cart there.</li>
                <li>Review your cart and check out on pujaweddingstore.com.</li>
              </ol>
              <a className="button button--block" href={storeAccount.cart} target="_blank" rel="noreferrer">
                Go to official checkout <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <a className="button button--outline button--block" href={orderMail}>
                <Mail size={16} aria-hidden="true" /> Email this list to the store
              </a>
            </div>
          ) : (
            <p className="fine" style={{ marginTop: 20 }}>
              Use the form to send your service enquiry. The team will confirm availability and next steps.
            </p>
          )}
        </div>
        <div className="note">
          <Info size={16} aria-hidden="true" />
          <span>Your bag is kept in this browser only. Nothing is ordered until you check out on the official store.</span>
        </div>
        <button type="button" className="text-link" style={{ justifySelf: "start" }} onClick={() => lists.clear("bag")}>
          Clear bag
        </button>
        {enquiries.length === 0 && (
          <div className="panel panel--sand">
            <p className="small" style={{ marginBottom: 12 }}>
              Planning an event too?
            </p>
            <div className="chips">
              {services.slice(0, 4).map((s) => (
                <Link key={s.slug} className="chip" href={`/services/${s.slug}`}>
                  {s.title}
                </Link>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
