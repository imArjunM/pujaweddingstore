"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { RemoteImage } from "@/components/remote-image";
import { Visual } from "@/components/photo";
import type { ListItem } from "@/lib/store";

export function Empty({ icon, title, text, href, cta }: { icon: ReactNode; title: string; text: string; href?: string; cta?: string }) {
  return (
    <div className="empty">
      {icon}
      <h3>{title}</h3>
      <p className="copy">{text}</p>
      {href && cta && (
        <div className="actions">
          <Link className="button" href={href}>
            {cta} <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}

export function MiniCard({ item, actions }: { item: ListItem; actions: ReactNode }) {
  return (
    <div className="mini-card">
      <Link href={item.href} className="mini-card__art" tabIndex={-1} aria-hidden="true">
        {item.image ? <RemoteImage src={item.image} alt="" slug={item.art} sizes="240px" /> : <Visual slug={item.art} tone="paper" sizes="240px" />}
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

const ORDER_TONE: Record<string, string> = {
  pending_payment: "warn",
  awaiting_payment: "warn",
  confirmed: "good",
  processing: "good",
  packed: "good",
  shipped: "good",
  out_for_delivery: "good",
  delivered: "good",
  cancelled: "bad",
  refunded: "bad",
  payment_failed: "bad",
  new: "warn",
  contacted: "",
  quote_sent: "warn",
  booked: "good",
  completed: "good",
};

export const humanize = (s: string) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

export function StatusPill({ status, label }: { status: string; label?: string }) {
  const tone = ORDER_TONE[status];
  return <span className={`status-pill${tone ? ` status-pill--${tone}` : ""}`}>{label ?? humanize(status)}</span>;
}

export function Loading({ what }: { what: string }) {
  return (
    <p className="copy" aria-busy="true">
      Loading {what}…
    </p>
  );
}
