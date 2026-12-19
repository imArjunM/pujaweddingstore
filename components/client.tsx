"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Heart, ShoppingBag, CalendarPlus } from "lucide-react";
import { lists, useList, type ListItem } from "@/lib/store";

type ToastMsg = { text: string; href?: string; cta?: string; id: number };

export function toast(text: string, href?: string, cta?: string) {
  window.dispatchEvent(new CustomEvent<ToastMsg>("pws-toast", { detail: { text, href, cta, id: Date.now() } }));
}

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
        <div className="toast" key={msg.id}>
          <Check size={18} aria-hidden="true" />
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

export function AddToBagButton({ item, size, block }: { item: ListItem; size?: "sm"; block?: boolean }) {
  const inBag = useList("bag").find((i) => i.slug === item.slug);
  const isService = item.kind === "service";
  const label = isService ? (inBag ? "In enquiry list" : "Add to enquiry") : inBag ? `In bag · ${inBag.qty ?? 1}` : "Add to bag";
  const onClick = () => {
    if (isService && inBag) return;
    lists.add("bag", item);
    toast(isService ? `${item.title} added to your enquiry list` : `${item.title} added to your bag`, "/cart", "View bag");
  };
  const Icon = isService ? CalendarPlus : ShoppingBag;
  return (
    <button type="button" className={`button${size === "sm" ? " button--sm" : ""}${block ? " button--block" : ""}`} onClick={onClick} aria-live="polite">
      <Icon size={16} aria-hidden="true" /> {label}
    </button>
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
  const bag = useList("bag");
  const n = bag.reduce((s, i) => s + (i.qty ?? 1), 0);
  return n > 0 ? <span className="icon-btn__badge">{n > 99 ? "99+" : n}</span> : null;
}
export function SavedCount() {
  const n = useList("saved").length;
  return n > 0 ? <span className="icon-btn__badge">{n}</span> : null;
}
