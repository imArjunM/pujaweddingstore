"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock, Plus, ShieldCheck } from "lucide-react";
import { RemoteImage } from "@/components/remote-image";
import { FormError } from "@/components/forms";
import { AddressForm, AddressLines, useAddresses } from "@/components/account/addresses";
import { orderApi, storeApi } from "@/lib/api/services";
import { getErrorMessage } from "@/lib/api/errors";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { formatMoney } from "@/lib/format";

type Method = "card" | "cash_on_delivery";

function newKey() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `k-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function Checkout() {
  const { status } = useAuth();
  const { cart, isLoading } = useCart();
  const router = useRouter();
  const client = useQueryClient();
  const addresses = useAddresses();
  const config = useQuery({ queryKey: ["payments", "config"], queryFn: storeApi.config, staleTime: 5 * 60_000, enabled: status === "authenticated" });
  const [addressId, setAddressId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [method, setMethod] = useState<Method>("card");
  const [notes, setNotes] = useState("");
  // One key per checkout attempt: a double click or a retry after a timeout never places two orders.
  const key = useRef<string>(newKey());

  useEffect(() => {
    if (status === "guest") router.replace("/account?next=/checkout");
  }, [status, router]);

  const list = addresses.data ?? [];
  const chosen = list.find((a) => a._id === addressId) ?? list.find((a) => a.isDefault) ?? list[0];
  const cod = config.data?.cashOnDelivery;
  const codAllowed = Boolean(cod?.enabled && chosen && (cod.states === null || cod.states.includes(chosen.state)));
  const payWith: Method = method === "cash_on_delivery" && !codAllowed ? "card" : method;

  const place = useMutation({
    mutationFn: () => orderApi.place({ addressId: chosen?._id, paymentMethod: payWith, notes: notes.trim() || undefined }, key.current),
    onSuccess: (order) => {
      void client.invalidateQueries({ queryKey: ["cart"] });
      void client.invalidateQueries({ queryKey: ["orders"] });
      router.replace(order.canPay && order.paymentMethod === "card" ? `/checkout/pay/${order.orderNumber}` : `/account/orders/${order.orderNumber}?placed=1`);
    },
    onError: () => {
      key.current = newKey();
    },
  });

  const issues = useMemo(() => (cart.issues as unknown[]).map((i) => (typeof i === "string" ? i : (i as { message: string }).message)), [cart.issues]);

  if (status !== "authenticated" || isLoading || addresses.isPending)
    return (
      <p className="copy" aria-busy="true">
        Preparing checkout…
      </p>
    );

  if (!cart.lines.length && !place.isPending && !place.isSuccess)
    return (
      <div className="empty">
        <h2>Your bag is empty.</h2>
        <p className="copy">Add something to your bag to check out.</p>
        <div className="actions">
          <Link className="button" href="/shop">
            Shop all
          </Link>
        </div>
      </div>
    );

  const showForm = adding || list.length === 0;

  return (
    <div className="checkout">
      <div>
        <section className="checkout__step" aria-labelledby="co-address">
          <h2 id="co-address">
            <span>01</span> Delivery address
          </h2>
          {!showForm && (
            <div className="choice-list" role="radiogroup" aria-label="Delivery address">
              {list.map((a) => (
                <label className="choice" key={a._id}>
                  <input type="radio" name="address" checked={chosen?._id === a._id} onChange={() => setAddressId(a._id)} />
                  <span>
                    <strong>{a.label || a.fullName}</strong>
                    <span>
                      <AddressLines a={a} />
                    </span>
                  </span>
                  {a.isDefault && <span className="status-pill">Default</span>}
                </label>
              ))}
              <button type="button" className="text-link" style={{ justifySelf: "start" }} onClick={() => setAdding(true)}>
                <Plus size={14} aria-hidden="true" /> Add a new address
              </button>
            </div>
          )}
          {showForm && (
            <AddressForm
              submitLabel="Save and use this address"
              onSaved={(a) => {
                setAddressId(a._id);
                setAdding(false);
              }}
              onCancel={list.length ? () => setAdding(false) : undefined}
            />
          )}
        </section>

        <section className="checkout__step" aria-labelledby="co-pay">
          <h2 id="co-pay">
            <span>02</span> Payment
          </h2>
          <div className="choice-list" role="radiogroup" aria-label="Payment method">
            <label className="choice">
              <input type="radio" name="method" checked={payWith === "card"} onChange={() => setMethod("card")} />
              <span>
                <strong>Credit or debit card</strong>
                <span>Pay securely on the next step. Items are held for {config.data?.paymentTimeoutMinutes ?? 30} minutes.</span>
              </span>
              <Lock size={16} aria-hidden="true" />
            </label>
            {cod?.enabled && (
              <label className="choice" aria-disabled={!codAllowed}>
                <input type="radio" name="method" disabled={!codAllowed} checked={payWith === "cash_on_delivery"} onChange={() => setMethod("cash_on_delivery")} />
                <span>
                  <strong>Pay on delivery</strong>
                  <span>{codAllowed ? "Pay by cash, debit or e-Transfer when your order arrives." : "Not available for this address."}</span>
                </span>
              </label>
            )}
          </div>
        </section>

        <section className="checkout__step" aria-labelledby="co-notes">
          <h2 id="co-notes">
            <span>03</span> Notes
          </h2>
          <div className="field">
            <label htmlFor="co-note">Anything we should know?</label>
            <textarea id="co-note" maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Delivery instructions, a gift message, or if you’d prefer to collect in store." />
          </div>
        </section>
      </div>

      <aside className="summary" aria-label="Order summary">
        <div className="panel">
          <p className="panel__title">Your order</p>
          <div className="mini-lines" style={{ marginTop: 14 }}>
            {cart.lines.map((l) => (
              <div className="mini-line" key={`${l.productId}-${l.variantId}`}>
                <span className="mini-line__art">
                  <RemoteImage src={l.image} alt="" slug={l.slug} sizes="56px" artOnly />
                  <b>{l.quantity}</b>
                </span>
                <span>
                  {l.name}
                  {l.variantName && <small className="small" style={{ display: "block" }}>{l.variantName}</small>}
                </span>
                <span>{formatMoney(l.lineTotal)}</span>
              </div>
            ))}
          </div>
          <div className="summary__rows">
            <div className="summary__row">
              <span>Subtotal</span>
              <span>{formatMoney(cart.totals.subtotal)}</span>
            </div>
            {cart.totals.discount > 0 && (
              <div className="summary__row">
                <span>Discount</span>
                <span>−{formatMoney(cart.totals.discount)}</span>
              </div>
            )}
            <div className="summary__row">
              <span>Delivery</span>
              <span>{cart.totals.shipping === 0 ? "Free" : formatMoney(cart.totals.shipping)}</span>
            </div>
            <div className="summary__row">
              <span>Tax (HST/GST)</span>
              <span>{formatMoney(cart.totals.tax)}</span>
            </div>
            <div className="summary__row summary__row--total">
              <span>Total</span>
              <span>{formatMoney(cart.totals.total)}</span>
            </div>
          </div>
          {issues.length > 0 && (
            <ul className="summary__issues">
              {issues.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
          <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
            <FormError message={place.error ? getErrorMessage(place.error) : null} />
            <button type="button" className="button button--block" disabled={!chosen || showForm || !cart.canCheckout || place.isPending} onClick={() => place.mutate()}>
              <Lock size={16} aria-hidden="true" /> {place.isPending ? "Placing order…" : payWith === "card" ? "Continue to payment" : "Place order"}
            </button>
            <p className="fine" style={{ display: "flex", gap: 8 }}>
              <ShieldCheck size={15} aria-hidden="true" style={{ flex: "none", marginTop: 2 }} /> Prices and stock are checked again when you place the order. Card details are handled by our payment processor and never stored by us.
            </p>
            <Link className="text-link" href="/cart" style={{ justifySelf: "center" }}>
              Back to bag
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
