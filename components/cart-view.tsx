"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowUpRight, Info, Lock, ShoppingBag, Truck } from "lucide-react";
import { Visual } from "@/components/photo";
import { QuantityStepper, toast } from "@/components/client";
import { EnquiryForm, EnquirySent } from "@/components/enquiry-form";
import { RemoteImage } from "@/components/remote-image";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { useNav } from "@/lib/nav";
import { lists, useList, type ListItem } from "@/lib/store";
import { formatMoney } from "@/lib/format";
import type { CartLine } from "@/lib/types";

const LINE_PROBLEM: Record<string, string> = {
  out_of_stock: "Out of stock — remove it to check out.",
  insufficient_stock: "Only a few left — lower the quantity.",
  unavailable: "No longer available.",
  in_store_only: "Sold in store only — visit us in Brampton.",
};

function ProductLine({ line }: { line: CartLine }) {
  const { setQuantity, remove, isUpdating } = useCart();
  const problem = line.status !== "ok" ? (LINE_PROBLEM[line.status] ?? "Needs attention before checkout.") : null;
  return (
    <li className="cart-item">
      <Link href={`/product/${line.slug}`} className="cart-item__art" aria-hidden="true" tabIndex={-1}>
        <RemoteImage src={line.image} alt="" slug={line.slug} sizes="240px" artOnly />
      </Link>
      <div>
        {line.variantName && <span className="cart-item__cat">{line.variantName}</span>}
        <Link href={`/product/${line.slug}`} className="cart-item__title">
          {line.name}
        </Link>
        <p className="cart-item__meta">
          {formatMoney(line.unitPrice)} each
          {line.compareAtPrice && line.compareAtPrice > line.unitPrice && <s className="price__was"> {formatMoney(line.compareAtPrice)}</s>}
        </p>
        {problem && (
          <p className="cart-item__problem">
            <AlertTriangle size={14} aria-hidden="true" /> {problem}
          </p>
        )}
        <div className="cart-item__links">
          <button
            type="button"
            onClick={() => {
              lists.add("saved", { slug: line.slug, title: line.name, category: "Product", href: `/product/${line.slug}`, kind: "product", art: line.slug, image: line.image });
              void remove(line);
              toast(`Moved “${line.name}” to saved`, "/account?tab=saved", "View saved");
            }}
          >
            Save for later
          </button>
          <button type="button" onClick={() => void remove(line)}>
            Remove
          </button>
        </div>
      </div>
      <div className="cart-item__side">
        <QuantityStepper value={line.quantity} max={Math.max(1, line.maxQuantity)} label={line.name} disabled={isUpdating} onChange={(n) => void setQuantity(line, n)} />
        <strong className="cart-item__total">{formatMoney(line.lineTotal)}</strong>
      </div>
    </li>
  );
}

function ServiceLine({ item }: { item: ListItem }) {
  return (
    <li className="cart-item cart-item--compact">
      <Link href={item.href} className="cart-item__art" aria-hidden="true" tabIndex={-1}>
        {item.image ? <RemoteImage src={item.image} alt="" slug={item.slug} sizes="160px" /> : <Visual slug={item.art} tone="maroon" sizes="160px" />}
      </Link>
      <div>
        <span className="cart-item__cat">Service</span>
        <Link href={item.href} className="cart-item__title">
          {item.title}
        </Link>
        <p className="cart-item__meta">Availability and pricing confirmed by the team</p>
        <div className="cart-item__links">
          <button type="button" onClick={() => lists.remove("enquiry", item.slug)}>
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

export default function CartView() {
  const { cart, isLoading, isUpdating, clear } = useCart();
  const { status } = useAuth();
  const enquiry = useList("enquiry");
  const nav = useNav();
  const router = useRouter();
  const [sent, setSent] = useState<string | null>(null);
  const { totals } = cart;
  const toFree = totals.freeShippingThreshold > 0 ? Math.max(0, totals.freeShippingThreshold - totals.subtotal) : 0;
  const issues = (cart.issues as unknown[]).map((i) => (typeof i === "string" ? i : (i as { message: string }).message));

  if (isLoading && enquiry.length === 0)
    return (
      <div className="empty" aria-busy="true">
        <p className="copy">Loading your bag…</p>
      </div>
    );

  if (cart.lines.length === 0 && enquiry.length === 0 && sent) return <EnquirySent number={sent} />;

  if (cart.lines.length === 0 && enquiry.length === 0)
    return (
      <div className="empty">
        <ShoppingBag className="empty__icon" strokeWidth={1} aria-hidden="true" />
        <h2>Your bag is empty.</h2>
        <p className="copy">Add pieces from the shop, or add services to build an enquiry for your celebration.</p>
        <div className="actions">
          <Link className="button" href="/shop">
            Shop all <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <Link className="button button--outline" href="/services">
            Browse services
          </Link>
        </div>
      </div>
    );

  const checkout = () => router.push(status === "authenticated" ? "/checkout" : "/account?next=/checkout");

  return (
    <div className="cart">
      <div>
        {cart.lines.length > 0 && (
          <section className="cart__group" aria-labelledby="bag-items" aria-busy={isUpdating}>
            <div className="cart__group-head">
              <h2 id="bag-items">Items</h2>
              <span className="small">
                {cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}
              </span>
            </div>
            <ul className="plain-list">
              {cart.lines.map((l) => (
                <ProductLine key={`${l.productId}-${l.variantId}`} line={l} />
              ))}
            </ul>
          </section>
        )}

        {enquiry.length === 0 && sent && (
          <section className="cart__group" id="enquiry">
            <EnquirySent number={sent} />
          </section>
        )}
        {enquiry.length > 0 && (
          <section className="cart__group" id="enquiry" aria-labelledby="bag-enquiries">
            <div className="cart__group-head">
              <h2 id="bag-enquiries">Service enquiry</h2>
              <span className="small">
                {enquiry.length} {enquiry.length === 1 ? "service" : "services"}
              </span>
            </div>
            <ul className="plain-list">
              {enquiry.map((i) => (
                <ServiceLine key={i.slug} item={i} />
              ))}
            </ul>
            <div style={{ marginTop: 28 }}>
              <EnquiryForm services={enquiry} onSent={setSent} />
            </div>
          </section>
        )}
      </div>

      <aside className="summary" aria-label="Order summary">
        {cart.lines.length > 0 ? (
          <div className="panel">
            <p className="panel__title">Order summary</p>
            <div className="summary__rows">
              <div className="summary__row">
                <span>Subtotal</span>
                <span>{formatMoney(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="summary__row">
                  <span>Discount</span>
                  <span>−{formatMoney(totals.discount)}</span>
                </div>
              )}
              <div className="summary__row">
                <span>Delivery</span>
                <span>{totals.shipping === 0 ? "Free" : formatMoney(totals.shipping)}</span>
              </div>
              <div className="summary__row">
                <span>Tax (HST/GST)</span>
                <span>{formatMoney(totals.tax)}</span>
              </div>
              <div className="summary__row summary__row--total">
                <span>Total</span>
                <span>{formatMoney(totals.total)}</span>
              </div>
            </div>
            {toFree > 0 && (
              <p className="fine summary__free">
                <Truck size={15} aria-hidden="true" /> Add {formatMoney(toFree)} more for free delivery.
              </p>
            )}
            {issues.length > 0 && (
              <ul className="summary__issues">
                {issues.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            )}
            <div style={{ display: "grid", gap: 14, marginTop: 20 }}>
              <button type="button" className="button button--block" disabled={!cart.canCheckout || isUpdating} onClick={checkout}>
                <Lock size={16} aria-hidden="true" /> {status === "authenticated" ? "Checkout" : "Sign in to check out"}
              </button>
              <p className="fine" style={{ textAlign: "center" }}>
                Delivery is set from your address at checkout.
              </p>
            </div>
          </div>
        ) : (
          <div className="panel">
            <p className="panel__title">Your enquiry</p>
            <p className="fine">Send the form to share your plans. The team will confirm availability and next steps — nothing is booked or charged until you agree a quotation.</p>
          </div>
        )}
        <div className="note">
          <Info size={16} aria-hidden="true" />
          <span>Prices, stock and delivery are confirmed live. Services are never charged online.</span>
        </div>
        {cart.lines.length > 0 && (
          <button type="button" className="text-link" style={{ justifySelf: "start" }} onClick={() => void clear()}>
            Empty bag
          </button>
        )}
        {enquiry.length === 0 && (
          <div className="panel panel--sand">
            <p className="small" style={{ marginBottom: 12 }}>
              Planning an event too?
            </p>
            <div className="chips">
              {nav.services.slice(0, 4).map((s) => (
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
