"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Download, Package, Truck } from "lucide-react";
import { RemoteImage } from "@/components/remote-image";
import { FormError } from "@/components/forms";
import { orderApi } from "@/lib/api/services";
import { publicBaseURL } from "@/lib/api/config";
import { getErrorMessage } from "@/lib/api/errors";
import { formatDate, formatMoney } from "@/lib/format";
import { Empty, Loading, StatusPill, humanize } from "./common";

const METHOD: Record<string, string> = { card: "Card", cash_on_delivery: "Pay on delivery", upi: "Interac e-Transfer", cash: "Cash", invoice: "Invoice", pay_later: "Pay later" };

export function OrderList() {
  const [page, setPage] = useState(1);
  const q = useQuery({ queryKey: ["orders", "list", page, 10], queryFn: () => orderApi.list({ page, limit: 10 }), placeholderData: (p) => p });
  return (
    <section>
      <div className="account-head">
        <h2>Orders</h2>
      </div>
      {q.isPending ? (
        <Loading what="your orders" />
      ) : q.isError ? (
        <FormError message={getErrorMessage(q.error)} />
      ) : !q.data.orders.length ? (
        <Empty icon={<Package className="empty__icon" strokeWidth={1} aria-hidden="true" />} title="No orders yet." text="When you check out, your orders and their delivery status appear here." href="/shop" cta="Start shopping" />
      ) : (
        <>
          <table className="data-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Placed</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {q.data.orders.map((o) => (
                <tr key={o.orderNumber}>
                  <td>
                    <Link href={`/account/orders/${o.orderNumber}`}>{o.orderNumber}</Link>
                  </td>
                  <td>{formatDate(o.createdAt)}</td>
                  <td>{o.itemCount}</td>
                  <td>{formatMoney(o.total, o.currency)}</td>
                  <td>
                    <StatusPill status={o.status} />
                    {o.canPay && o.paymentMethod === "card" && (
                      <Link className="inline-link small" style={{ marginLeft: 10 }} href={`/checkout/pay/${o.orderNumber}`}>
                        Pay now
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {q.data.pagination.totalPages > 1 && (
            <nav className="pager" aria-label="Pages">
              <button className="button button--sm button--outline" disabled={!q.data.pagination.hasPreviousPage} onClick={() => setPage((p) => p - 1)}>
                Previous
              </button>
              <span>
                Page {page} of {q.data.pagination.totalPages}
              </span>
              <button className="button button--sm button--outline" disabled={!q.data.pagination.hasNextPage} onClick={() => setPage((p) => p + 1)}>
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}

export function OrderDetail({ orderNumber }: { orderNumber: string }) {
  const placed = useSearchParams().get("placed");
  const client = useQueryClient();
  const q = useQuery({ queryKey: ["orders", "detail", orderNumber], queryFn: () => orderApi.get(orderNumber) });
  const cancel = useMutation({
    mutationFn: () => orderApi.cancel(orderNumber),
    onSuccess: (order) => {
      client.setQueryData(["orders", "detail", orderNumber], order);
      void client.invalidateQueries({ queryKey: ["orders", "list"] });
    },
  });

  if (q.isPending) return <Loading what="the order" />;
  if (q.isError) return <FormError message={getErrorMessage(q.error)} />;
  const o = q.data;
  const a = o.shippingAddress;

  return (
    <section style={{ display: "grid", gap: 28 }}>
      <Link className="text-link" href="/account/orders" style={{ justifySelf: "start" }}>
        <ArrowLeft size={14} aria-hidden="true" /> All orders
      </Link>
      {placed && (
        <div className="panel panel--sand confirm" role="status">
          <CheckCircle2 size={30} strokeWidth={1.4} aria-hidden="true" />
          <p className="panel__title">Thank you — your order is in.</p>
          <p className="copy">A confirmation is on its way to your email. We’ll let you know when it ships.</p>
        </div>
      )}
      <div className="account-head" style={{ marginBottom: 0 }}>
        <h2>Order {o.orderNumber}</h2>
        <StatusPill status={o.status} />
      </div>
      <p className="small" style={{ marginTop: -16 }}>
        Placed {formatDate(o.createdAt, { dateStyle: "long", timeStyle: "short" })} · {METHOD[o.paymentMethod] ?? humanize(o.paymentMethod)} · Payment {humanize(o.paymentStatus).toLowerCase()}
      </p>

      {o.canPay && o.paymentMethod === "card" && (
        <div className="panel panel--sand" style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "space-between", alignItems: "center" }}>
          <span>
            Payment of <strong>{formatMoney(o.balanceDue || o.total, o.currency)}</strong> is still needed
            {o.paymentExpiresAt && <> by {formatDate(o.paymentExpiresAt, { timeStyle: "short" })}</>}. Items are held until then.
          </span>
          <Link className="button button--sm" href={`/checkout/pay/${o.orderNumber}`}>
            Pay now
          </Link>
        </div>
      )}

      <div className="account-grid">
        <div className="panel">
          <p className="panel__title">Items</p>
          <div className="mini-lines" style={{ marginTop: 12 }}>
            {o.items.map((i) => (
              <div className="mini-line" key={`${i.productId}-${i.variantId}`}>
                <span className="mini-line__art">
                  <RemoteImage src={i.image} alt="" slug={i.slug} sizes="56px" artOnly />
                  <b>{i.quantity}</b>
                </span>
                <span>
                  {i.slug ? <Link href={`/product/${i.slug}`}>{i.name}</Link> : i.name}
                  {i.variantName && <small className="small" style={{ display: "block" }}>{i.variantName}</small>}
                </span>
                <span>{formatMoney(i.lineTotal, o.currency)}</span>
              </div>
            ))}
          </div>
          <div className="summary__rows">
            <div className="summary__row">
              <span>Subtotal</span>
              <span>{formatMoney(o.subtotal, o.currency)}</span>
            </div>
            {o.discount > 0 && (
              <div className="summary__row">
                <span>Discount</span>
                <span>−{formatMoney(o.discount, o.currency)}</span>
              </div>
            )}
            <div className="summary__row">
              <span>Delivery</span>
              <span>{o.shipping === 0 ? "Free" : formatMoney(o.shipping, o.currency)}</span>
            </div>
            <div className="summary__row">
              <span>Tax</span>
              <span>{formatMoney(o.tax, o.currency)}</span>
            </div>
            <div className="summary__row summary__row--total">
              <span>Total</span>
              <span>{formatMoney(o.total, o.currency)}</span>
            </div>
            {o.amountPaid > 0 && o.balanceDue > 0 && (
              <div className="summary__row">
                <span>Paid so far</span>
                <span>{formatMoney(o.amountPaid, o.currency)}</span>
              </div>
            )}
          </div>
        </div>
        <div style={{ display: "grid", gap: "var(--gap)" }}>
          {a && (
            <div className="panel">
              <p className="panel__title">Delivering to</p>
              <address className="small" style={{ fontStyle: "normal", marginTop: 10, lineHeight: 1.6 }}>
                {a.fullName}
                <br />
                {a.line1}
                {a.line2 && <>, {a.line2}</>}
                <br />
                {a.city}, {a.state} {a.postalCode}
                {a.phone && (
                  <>
                    <br />
                    {a.phone}
                  </>
                )}
              </address>
              {o.fulfillment?.trackingNumber && (
                <p className="small" style={{ marginTop: 14, display: "flex", gap: 8 }}>
                  <Truck size={16} aria-hidden="true" /> {o.fulfillment.carrier ?? "Tracking"}: <strong>{o.fulfillment.trackingNumber}</strong>
                </p>
              )}
            </div>
          )}
          {o.statusHistory && o.statusHistory.length > 0 && (
            <div className="panel">
              <p className="panel__title">Progress</p>
              <ol className="log" style={{ marginTop: 14 }}>
                {o.statusHistory.map((h, i) => (
                  <li key={`${h.status}-${i}`}>
                    <strong>{humanize(h.status)}</strong>
                    <small>
                      {formatDate(h.at, { dateStyle: "medium", timeStyle: "short" })}
                      {h.note ? ` · ${h.note}` : ""}
                    </small>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <div className="actions">
            {"invoice" in o && (o as { invoice?: unknown }).invoice ? (
              <a className="button button--outline button--sm" href={`${publicBaseURL}/orders/${o.orderNumber}/invoice`}>
                <Download size={14} aria-hidden="true" /> Invoice (PDF)
              </a>
            ) : null}
            {o.canCancel && (
              <button
                type="button"
                className="button button--outline button--sm"
                disabled={cancel.isPending}
                onClick={() => {
                  if (window.confirm(`Cancel order ${o.orderNumber}? Items are released and any card payment is refunded.`)) cancel.mutate();
                }}
              >
                {cancel.isPending ? "Cancelling…" : "Cancel order"}
              </button>
            )}
            <Link className="text-link" href={`/contact?order=${o.orderNumber}`}>
              Help with this order
            </Link>
          </div>
          <FormError message={cancel.error ? getErrorMessage(cancel.error) : null} />
        </div>
      </div>
    </section>
  );
}
