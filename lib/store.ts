"use client";

import { useSyncExternalStore } from "react";

/**
 * Small client-side lists kept in this browser only (localStorage).
 * Purchases, prices, accounts and orders stay on the official WooCommerce store.
 */
export type Kind = "product" | "service" | "collection";
export type ListItem = { slug: string; title: string; category: string; href: string; kind: Kind; art: string; qty?: number; addedAt?: number };
export type ListName = "bag" | "saved" | "recent";

const KEY: Record<ListName, string> = { bag: "pws-bag", saved: "pws-saved", recent: "pws-recent" };
const EMPTY: ListItem[] = [];
const cache: Partial<Record<ListName, { raw: string | null; value: ListItem[] }>> = {};
const listeners = new Set<() => void>();

function read(name: ListName): ListItem[] {
  if (typeof window === "undefined") return EMPTY;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY[name]);
  } catch {
    return EMPTY;
  }
  const hit = cache[name];
  if (hit && hit.raw === raw) return hit.value;
  let value: ListItem[] = EMPTY;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    value = Array.isArray(parsed) ? parsed : EMPTY;
  } catch {
    value = EMPTY;
  }
  cache[name] = { raw, value };
  return value;
}

function write(name: ListName, items: ListItem[]) {
  try {
    window.localStorage.setItem(KEY[name], JSON.stringify(items));
  } catch {
    /* storage unavailable: lists simply won't persist */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (!e.key || Object.values(KEY).includes(e.key)) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useList(name: ListName) {
  return useSyncExternalStore(subscribe, () => read(name), () => EMPTY);
}

export const lists = {
  add(name: ListName, item: ListItem) {
    const items = read(name);
    const existing = items.find((i) => i.slug === item.slug);
    if (name === "bag" && existing) {
      write(name, items.map((i) => (i.slug === item.slug ? { ...i, qty: Math.min(99, (i.qty ?? 1) + 1) } : i)));
      return;
    }
    const next = [{ ...item, qty: name === "bag" ? item.qty ?? 1 : undefined, addedAt: Date.now() }, ...items.filter((i) => i.slug !== item.slug)];
    write(name, name === "recent" ? next.slice(0, 8) : next);
  },
  remove(name: ListName, slug: string) {
    write(name, read(name).filter((i) => i.slug !== slug));
  },
  toggle(name: ListName, item: ListItem) {
    if (read(name).some((i) => i.slug === item.slug)) lists.remove(name, item.slug);
    else lists.add(name, item);
  },
  setQty(slug: string, qty: number) {
    write("bag", read("bag").map((i) => (i.slug === slug ? { ...i, qty: Math.max(1, Math.min(99, qty)) } : i)));
  },
  clear(name: ListName) {
    write(name, []);
  },
};
