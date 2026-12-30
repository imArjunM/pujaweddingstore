"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Lock } from "lucide-react";
import { Field, FormError } from "@/components/forms";
import { orderApi, paymentApi } from "@/lib/api/services";
import { getErrorMessage } from "@/lib/api/errors";
import { useAuth } from "@/lib/auth";
import { formatMoney } from "@/lib/format";
import type { Order, PaymentSession } from "@/lib/types";

function useCountdown(until: string | null | undefined) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!until) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [until]);
  if (!until) return null;
  const ms = Math.max(0, new Date(until).getTime() - now);
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return { ms, label: `${m}:${String(s).padStart(2, "0")}` };
}

async function waitForSuccess(paymentId: string) {
  for (let i = 0; i < 10; i++) {
    const p = await paymentApi.status(paymentId).catch(() => null);
    if (p?.status === "succeeded") return;
    if (p?.status === "failed") throw new Error(p.failureReason ?? "Payment failed.");
    await new Promise((r) => setTimeout(r, 1500));
  }
}

export function PayOrder({ orderNumber }: { orderNumber: string }) {
  const { status } = useAuth();
  const router = useRouter();
  const client = useQueryClient();
  const order = useQuery({ queryKey: ["orders", "detail", orderNumber], queryFn: () => orderApi.get(orderNumber), enabled: status === "authenticated" });
  const session = useMutation({ mutationFn: () => paymentApi.session(orderNumber) });
  const started = useRef(false);

  useEffect(() => {
    if (status === "guest") router.replace(`/account?next=/checkout/pay/${orderNumber}`);
  }, [status, router, orderNumber]);
  useEffect(() => {
    if (order.data?.canPay && !started.current) {
      started.current = true;
      session.mutate();
    }
  }, [order.data?.canPay, session]);

  const countdown = useCountdown(order.data?.paymentMethod === "card" ? order.data.paymentExpiresAt : null);
  const onPaid = () => {
    void client.invalidateQueries({ queryKey: ["orders"] });
    router.replace(`/account/orders/${orderNumber}?placed=1`);
  };

  if (status !== "authenticated" || order.isPending) return <p className="copy">Loading payment…</p>;
  if (order.isError) return <FormError message={getErrorMessage(order.error)} />;
  const o = order.data;

  if (!o.canPay || countdown?.ms === 0)
    return (
      <div className="empty">
        <h2>{o.paymentStatus === "paid" ? "This order is already paid." : "This order can no longer be paid online."}</h2>
        <p className="copy">{o.status === "cancelled" ? "The payment window closed and the items were released. You can place a new order any time." : "Questions? Contact the store."}</p>
        <div className="actions">
          <Link className="button button--outline" href={`/account/orders/${o.orderNumber}`}>
            View order
          </Link>
        </div>
      </div>
    );

  return (
    <div className="checkout">
      <section>
        <p className="small" style={{ marginBottom: 20 }}>
          Order {o.orderNumber} · <strong>{formatMoney(o.balanceDue || o.total, o.currency)}</strong>
          {countdown && (
            <>
              {" "}
              · items held for <strong>{countdown.label}</strong>
            </>
          )}
        </p>
        <div className="panel">
          {session.isError ? (
            <FormError message={getErrorMessage(session.error)} />
          ) : !session.data ? (
            <p className="small">Preparing secure payment…</p>
          ) : session.data.provider === "stripe" ? (
            <StripeForm session={session.data} order={o} onPaid={onPaid} />
          ) : (
            <TestCardForm session={session.data} order={o} onPaid={onPaid} />
          )}
        </div>
      </section>
      <aside className="summary">
        <div className="panel">
          <p className="panel__title">Summary</p>
          <div className="summary__rows">
            <div className="summary__row">
              <span>Items ({o.itemCount})</span>
              <span>{formatMoney(o.subtotal, o.currency)}</span>
            </div>
            <div className="summary__row">
              <span>Delivery</span>
              <span>{o.shipping === 0 ? "Free" : formatMoney(o.shipping, o.currency)}</span>
            </div>
            <div className="summary__row">
              <span>Tax</span>
              <span>{formatMoney(o.tax, o.currency)}</span>
            </div>
            <div className="summary__row summary__row--total">
              <span>To pay</span>
              <span>{formatMoney(o.balanceDue || o.total, o.currency)}</span>
            </div>
          </div>
          <Link className="text-link" href={`/account/orders/${o.orderNumber}`} style={{ display: "inline-block", marginTop: 16 }}>
            Pay later from your account
          </Link>
        </div>
      </aside>
    </div>
  );
}

/** Built-in test gateway (PAYMENT_PROVIDER=mock): validates the card like a real gateway, charges nothing. */
function TestCardForm({ session, order, onPaid }: { session: PaymentSession; order: Order; onPaid: () => void }) {
  const [card, setCard] = useState({ number: "", exp: "", cvc: "" });
  const pay = useMutation({
    mutationFn: async () => {
      const [mm, yy] = card.exp.split("/").map((v) => Number.parseInt(v.trim(), 10));
      const payment = await paymentApi.mockConfirm(session.payment.id, { number: card.number.replace(/\s/g, ""), expMonth: mm, expYear: yy < 100 ? 2000 + yy : yy, cvc: card.cvc });
      if (payment.status === "failed") throw new Error(payment.failureReason ?? "Your card was declined.");
      if (payment.status !== "succeeded") await waitForSuccess(payment.id);
    },
    onSuccess: onPaid,
  });
  const fmtNumber = (v: string) => v.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
  const fmtExp = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
  };
  return (
    <form
      className="form-stack"
      onSubmit={(e) => {
        e.preventDefault();
        pay.mutate();
      }}
    >
      <p className="panel__title">
        <CreditCard size={18} aria-hidden="true" style={{ verticalAlign: "-3px" }} /> Card details
      </p>
      <p className="card-test">Test mode: no money is taken. Use 4242 4242 4242 4242, any future date and any 3 digits.</p>
      <FormError message={pay.error ? getErrorMessage(pay.error) : null} />
      <Field id="cc-number" label="Card number">
        <input id="cc-number" inputMode="numeric" autoComplete="cc-number" required value={card.number} onChange={(e) => setCard({ ...card, number: fmtNumber(e.target.value) })} placeholder="1234 1234 1234 1234" />
      </Field>
      <div className="form-grid">
        <Field id="cc-exp" label="Expiry (MM / YY)">
          <input id="cc-exp" inputMode="numeric" autoComplete="cc-exp" required value={card.exp} onChange={(e) => setCard({ ...card, exp: fmtExp(e.target.value) })} placeholder="MM / YY" />
        </Field>
        <Field id="cc-cvc" label="Security code">
          <input id="cc-cvc" inputMode="numeric" autoComplete="cc-csc" required maxLength={4} value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "") })} placeholder="CVC" />
        </Field>
      </div>
      <button className="button button--block" type="submit" disabled={pay.isPending}>
        <Lock size={16} aria-hidden="true" /> {pay.isPending ? "Processing…" : `Pay ${formatMoney(session.payment.amount, order.currency)}`}
      </button>
    </form>
  );
}

// ── Stripe (production) ──
type StripeLike = {
  elements: (options: { clientSecret: string; appearance?: object }) => { create: (type: "payment") => { mount: (el: HTMLElement) => void; destroy: () => void } };
  confirmPayment: (options: { elements: unknown; redirect: "if_required"; confirmParams: { return_url: string } }) => Promise<{ error?: { message?: string } }>;
};

function loadStripe(publishableKey: string): Promise<StripeLike> {
  const w = window as unknown as { Stripe?: (key: string) => StripeLike };
  if (w.Stripe) return Promise.resolve(w.Stripe(publishableKey));
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://js.stripe.com/v3/";
    script.async = true;
    script.onload = () => (w.Stripe ? resolve(w.Stripe(publishableKey)) : reject(new Error("Stripe failed to load.")));
    script.onerror = () => reject(new Error("Could not load the payment form. Check your connection."));
    document.head.appendChild(script);
  });
}

function StripeForm({ session, order, onPaid }: { session: PaymentSession; order: Order; onPaid: () => void }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stripeRef = useRef<{ stripe: StripeLike; elements: unknown } | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!session.publishableKey || !session.clientSecret) {
      setError("Card payments are not configured.");
      return;
    }
    let element: { destroy: () => void } | null = null;
    loadStripe(session.publishableKey)
      .then((stripe) => {
        const elements = stripe.elements({
          clientSecret: session.clientSecret!,
          appearance: { theme: "flat", variables: { colorPrimary: "#742C2A", colorBackground: "#FBF8F1", borderRadius: "2px", fontFamily: "Manrope, system-ui, sans-serif" } },
        });
        const payment = elements.create("payment");
        if (mountRef.current) payment.mount(mountRef.current);
        element = payment;
        stripeRef.current = { stripe, elements };
        setReady(true);
      })
      .catch((err: Error) => setError(err.message));
    return () => element?.destroy();
  }, [session.clientSecret, session.publishableKey]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripeRef.current) return;
    setPending(true);
    setError(null);
    const result = await stripeRef.current.stripe.confirmPayment({
      elements: stripeRef.current.elements,
      redirect: "if_required",
      confirmParams: { return_url: `${window.location.origin}/account/orders/${order.orderNumber}?placed=1` },
    });
    if (result.error) {
      setError(result.error.message ?? "Your payment could not be completed.");
      setPending(false);
      return;
    }
    try {
      await waitForSuccess(session.payment.id);
      onPaid();
    } catch (err) {
      setError((err as Error).message);
      setPending(false);
    }
  };

  return (
    <form onSubmit={submit} className="form-stack">
      <FormError message={error} />
      <div ref={mountRef} style={{ minHeight: 96 }} />
      <button type="submit" className="button button--block" disabled={!ready || pending}>
        <Lock size={16} aria-hidden="true" /> {pending ? "Processing…" : `Pay ${formatMoney(session.payment.amount, order.currency)}`}
      </button>
    </form>
  );
}
