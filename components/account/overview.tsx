"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, CalendarHeart, Heart, History, MapPin, Package } from "lucide-react";
import { AddToEnquiryButton } from "@/components/client";
import { enquiryApi, orderApi } from "@/lib/api/services";
import { useAuth } from "@/lib/auth";
import { lists, useList } from "@/lib/store";
import { formatDate, formatMoney } from "@/lib/format";
import { ENQUIRY_STATUS_LABEL } from "@/lib/types";
import { Empty, MiniCard, StatusPill } from "./common";

function SavedTab() {
  const saved = useList("saved");
  return (
    <section aria-labelledby="saved-h">
      <div className="account-head">
        <h2 id="saved-h">Saved items</h2>
        {saved.length > 0 && (
          <button type="button" className="text-link" onClick={() => lists.clear("saved")}>
            Clear all
          </button>
        )}
      </div>
      {saved.length === 0 ? (
        <Empty icon={<Heart className="empty__icon" strokeWidth={1} aria-hidden="true" />} title="Nothing saved yet." text="Tap the heart on any piece, collection or service to keep it here." href="/shop" cta="Start browsing" />
      ) : (
        <div className="mini-grid">
          {saved.map((i) => (
            <MiniCard
              key={i.slug}
              item={i}
              actions={
                <>
                  {i.kind === "service" ? <AddToEnquiryButton item={i} size="sm" /> : <Link href={i.href}>{i.kind === "product" ? "View & buy" : "Open collection"}</Link>}
                  <button type="button" onClick={() => lists.remove("saved", i.slug)}>
                    Remove
                  </button>
                </>
              }
            />
          ))}
        </div>
      )}
      <p className="fine" style={{ marginTop: 16 }}>
        Saved items are kept in this browser.
      </p>
    </section>
  );
}

function RecentTab() {
  const recent = useList("recent");
  return (
    <section aria-labelledby="recent-h">
      <div className="account-head">
        <h2 id="recent-h">Recently viewed</h2>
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
  );
}

function Overview() {
  const { user } = useAuth();
  const orders = useQuery({ queryKey: ["orders", "list", 1], queryFn: () => orderApi.list({ page: 1, limit: 3 }) });
  const enquiries = useQuery({ queryKey: ["enquiries", "mine"], queryFn: enquiryApi.mine });
  const recent = useList("recent");
  const toPay = orders.data?.orders.find((o) => o.canPay && o.paymentMethod === "card");

  return (
    <div style={{ display: "grid", gap: 40 }}>
      <div className="account-head">
        <h2>Welcome back, {user?.firstName}.</h2>
        <Link className="text-link" href="/shop">
          Continue shopping <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>

      {toPay && (
        <div className="panel panel--sand" style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "space-between", alignItems: "center" }}>
          <span>
            Order <strong>{toPay.orderNumber}</strong> is waiting for payment ({formatMoney(toPay.balanceDue || toPay.total)}).
          </span>
          <Link className="button button--sm" href={`/checkout/pay/${toPay.orderNumber}`}>
            Pay now
          </Link>
        </div>
      )}

      <div className="account-grid">
        <section className="panel" aria-labelledby="ov-orders">
          <div className="account-head" style={{ marginBottom: 12 }}>
            <p className="panel__title" id="ov-orders">
              Recent orders
            </p>
            <Link className="text-link" href="/account/orders">
              All orders
            </Link>
          </div>
          {orders.isPending ? (
            <p className="small">Loading…</p>
          ) : !orders.data?.orders.length ? (
            <p className="small">No orders yet. When you check out, they’ll appear here.</p>
          ) : (
            <ul className="plain-list" style={{ display: "grid", gap: 12 }}>
              {orders.data.orders.map((o) => (
                <li key={o.orderNumber} style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                  <Link className="inline-link" href={`/account/orders/${o.orderNumber}`}>
                    {o.orderNumber}
                  </Link>
                  <span className="small">{formatDate(o.createdAt)}</span>
                  <span className="small">{formatMoney(o.total, o.currency)}</span>
                  <StatusPill status={o.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel" aria-labelledby="ov-enq">
          <div className="account-head" style={{ marginBottom: 12 }}>
            <p className="panel__title" id="ov-enq">
              Service enquiries
            </p>
            <Link className="text-link" href="/account/enquiries">
              All
            </Link>
          </div>
          {enquiries.isPending ? (
            <p className="small">Loading…</p>
          ) : !enquiries.data?.length ? (
            <p className="small">
              Planning a wedding or puja? <Link className="inline-link" href="/services">Browse services</Link> and send an enquiry.
            </p>
          ) : (
            <ul className="plain-list" style={{ display: "grid", gap: 12 }}>
              {enquiries.data.slice(0, 3).map((e) => (
                <li key={e.enquiryNumber} style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                  <Link className="inline-link" href={`/account/enquiries/${e.enquiryNumber}`}>
                    {e.enquiryNumber}
                  </Link>
                  <span className="small">{e.eventDate ? formatDate(e.eventDate) : "Date to confirm"}</span>
                  <StatusPill status={e.status} label={ENQUIRY_STATUS_LABEL[e.status]} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="tiles">
        <Link className="tile" href="/account/orders">
          <Package size={28} strokeWidth={1.4} aria-hidden="true" />
          <h3>Orders</h3>
          <p>Track deliveries and review past orders.</p>
        </Link>
        <Link className="tile" href="/account/enquiries">
          <CalendarHeart size={28} strokeWidth={1.4} aria-hidden="true" />
          <h3>Enquiries</h3>
          <p>Quotations and updates for your events.</p>
        </Link>
        <Link className="tile" href="/account/addresses">
          <MapPin size={28} strokeWidth={1.4} aria-hidden="true" />
          <h3>Addresses</h3>
          <p>Where we deliver your orders.</p>
        </Link>
      </div>

      {recent.length > 0 && (
        <div>
          <div className="account-head">
            <h2 className="h-sub">Recently viewed</h2>
            <Link className="text-link" href="/account?tab=recent">
              See all
            </Link>
          </div>
          <div className="mini-grid">
            {recent.slice(0, 3).map((i) => (
              <MiniCard key={i.slug} item={i} actions={<Link href={i.href}>View</Link>} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function AccountHome() {
  const tab = useSearchParams().get("tab");
  if (tab === "saved") return <SavedTab />;
  if (tab === "recent") return <RecentTab />;
  return <Overview />;
}
