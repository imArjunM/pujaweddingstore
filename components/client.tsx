"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, Heart, ShoppingBag, CalendarPlus, Minus, Plus } from "lucide-react";
import { lists, useList, type ListItem } from "@/lib/store";
import { useCart } from "@/lib/cart";
import { toast, type ToastMsg } from "@/lib/toast";

export { toast };

export function Toaster() {
  const [msg, setMsg] = useState<ToastMsg | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      setMsg((e as CustomEvent<ToastMsg>).detail);
      clearTimeout(timer);
      timer = setTimeout(() => setMsg(null), 3600);
    };
    window.addEventListener("pws-toast", on);
    return () => {
      window.removeEventListener("pws-toast", on);
      clearTimeout(timer);
    };
  }, []);
  return (
    <div aria-live="polite" role="status">
      {msg && (
        <div className={`toast${msg.tone === "error" ? " toast--error" : ""}`} key={msg.id}>
          {msg.tone === "error" ? <AlertCircle size={18} aria-hidden="true" /> : <Check size={18} aria-hidden="true" />}
          <span>{msg.text}</span>
          {msg.href && <Link href={msg.href}>{msg.cta ?? "View"}</Link>}
        </div>
      )}
    </div>
  );
}

export function SaveButton({ item, variant = "icon" }: { item: ListItem; variant?: "icon" | "button" }) {
  const saved = useList("saved").some((i) => i.slug === item.slug);
  const onClick = () => {
    lists.toggle("saved", item);
    if (!saved) toast(`Saved “${item.title}”`, "/account?tab=saved", "View saved");
  };
  if (variant === "button")
    return (
      <button type="button" className="button button--outline" aria-pressed={saved} onClick={onClick}>
        <Heart size={16} fill={saved ? "currentColor" : "none"} aria-hidden="true" /> {saved ? "Saved" : "Save for later"}
      </button>
    );
  return (
    <button type="button" className="save-btn" aria-pressed={saved} aria-label={saved ? `Remove ${item.title} from saved` : `Save ${item.title}`} onClick={onClick}>
      <Heart size={17} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
    </button>
  );
}

/** Services are not bought online: they go on a list the shopper sends as one enquiry. */
export function AddToEnquiryButton({ item, size, block }: { item: ListItem; size?: "sm"; block?: boolean }) {
  const listed = useList("enquiry").some((i) => i.slug === item.slug);
  const onClick = () => {
    if (listed) return;
    lists.add("enquiry", item);
    toast(`${item.title} added to your enquiry`, "/cart#enquiry", "Send enquiry");
  };
  return (
    <button type="button" className={`button${size === "sm" ? " button--sm" : ""}${block ? " button--block" : ""}${listed ? " button--outline" : ""}`} onClick={onClick} aria-pressed={listed}>
      {listed ? <Check size={16} aria-hidden="true" /> : <CalendarPlus size={16} aria-hidden="true" />} {listed ? "On your enquiry" : "Add to enquiry"}
    </button>
  );
}

export type BuyableProduct = { id: string; name: string; inStock: boolean; inStoreOnly: boolean; variantCount: number; defaultVariant: { id: string } | null; slug: string };

/** Adds a product to the API-priced cart. Products with several options send shoppers to choose one. */
export function AddToCartButton({ product, variantId, quantity = 1, size, block }: { product: BuyableProduct; variantId?: string; quantity?: number; size?: "sm"; block?: boolean }) {
  const { add, cart } = useCart();
  const [pending, setPending] = useState(false);
  const cls = `button${size === "sm" ? " button--sm" : ""}${block ? " button--block" : ""}`;
  if (product.inStoreOnly)
    return (
      <Link className={`${cls} button--outline`} href="/contact">
        Sold in store
      </Link>
    );
  if (!product.inStock)
    return (
      <button type="button" className={`${cls} button--outline`} disabled>
        Out of stock
      </button>
    );
  if (!variantId && product.variantCount > 1)
    return (
      <Link className={cls} href={`/product/${product.slug}`}>
        Choose options
      </Link>
    );
  const variant = variantId ?? product.defaultVariant?.id;
  const inCart = cart.lines.filter((l) => l.productId === product.id && (!variant || l.variantId === variant)).reduce((s, l) => s + l.quantity, 0);
  const onClick = async () => {
    setPending(true);
    await add({ productId: product.id, variantId: variant, quantity }, product.name);
    setPending(false);
  };
  return (
    <button type="button" className={cls} onClick={onClick} disabled={pending} aria-live="polite">
      <ShoppingBag size={16} aria-hidden="true" /> {pending ? "Adding…" : inCart ? `In bag · ${inCart}` : "Add to bag"}
    </button>
  );
}

export function QuantityStepper({ value, onChange, max = 99, label, disabled }: { value: number; onChange: (n: number) => void; max?: number; label: string; disabled?: boolean }) {
  return (
    <div className="qty" role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={disabled || value <= 1} aria-label="Decrease quantity">
        <Minus size={14} aria-hidden="true" />
      </button>
      <span aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={disabled || value >= max} aria-label="Increase quantity">
        <Plus size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

export function RecordRecent({ item }: { item: ListItem }) {
  useEffect(() => {
    lists.add("recent", item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.slug]);
  return null;
}

export function BagCount() {
  const { count } = useCart();
  const n = count + useList("enquiry").length;
  return n > 0 ? <span className="icon-btn__badge">{n > 99 ? "99+" : n}</span> : null;
}
export function SavedCount() {
  const n = useList("saved").length;
  return n > 0 ? <span className="icon-btn__badge">{n}</span> : null;
}
