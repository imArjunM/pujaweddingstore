"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Send } from "lucide-react";
import { store } from "@/lib/content";
import { supportApi } from "@/lib/api/services";
import { getErrorMessage, isApiError } from "@/lib/api/errors";
import { useAuth } from "@/lib/auth";
import { Field, FormError, fieldError } from "@/components/forms";

/** Topic shown to the shopper → the support desk's topic. Services go to the enquiry desk instead. */
const TOPICS = [
  ["product", "Product question"],
  ["order", "An existing order"],
  ["delivery", "Delivery or pickup"],
  ["other", "Visiting the store"],
  ["other", "Something else"],
] as const;

export function ContactForm() {
  const params = useSearchParams();
  const { user } = useAuth();
  const order = params.get("order") ?? "";
  const [f, setF] = useState({
    name: "",
    email: "",
    phone: "",
    topic: order ? "1" : "0",
    subject: params.get("subject") ?? (order ? `Order ${order}` : ""),
    orderNumber: order,
    message: "",
  });
  const [prefilled, setPrefilled] = useState(false);
  if (user && !prefilled) {
    setPrefilled(true);
    setF((x) => ({ ...x, name: x.name || `${user.firstName} ${user.lastName}`, email: x.email || user.email, phone: x.phone || user.phone || "" }));
  }
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const topic = TOPICS[Number(f.topic)] ?? TOPICS[0];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      await supportApi.contact({
        name: f.name,
        email: f.email,
        phone: f.phone || undefined,
        topic: topic[0],
        subject: f.subject || topic[1],
        orderNumber: f.orderNumber.trim() || undefined,
        message: f.message,
      });
      setSent(true);
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  };

  if (sent)
    return (
      <div className="panel panel--sand confirm" role="status">
        <CheckCircle2 size={32} strokeWidth={1.4} aria-hidden="true" />
        <p className="panel__title">Message sent</p>
        <p className="copy">Thank you, {f.name.split(" ")[0]}. The team replies by email, usually within one business day.</p>
      </div>
    );

  const err = (n: string) => fieldError(error, n);
  const general = error && !(isApiError(error) && error.fieldErrors) ? getErrorMessage(error) : null;

  return (
    <form className="panel" onSubmit={submit} noValidate>
      <p className="panel__title">Send a message</p>
      <p className="small" style={{ marginBottom: 24 }}>
        Planning a wedding or event? <Link className="inline-link" href="/services">Send a service enquiry</Link> instead, so the events team can quote.
      </p>
      <FormError message={general} />
      <div className="form-grid" style={{ marginTop: general ? 16 : 0 }}>
        <Field id="c-name" label="Name" error={err("name")}>
          <input id="c-name" required autoComplete="name" value={f.name} onChange={set("name")} />
        </Field>
        <Field id="c-email" label="Email" error={err("email")}>
          <input id="c-email" type="email" required autoComplete="email" value={f.email} onChange={set("email")} />
        </Field>
        <Field id="c-phone" label="Phone" optional error={err("phone")}>
          <input id="c-phone" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} />
        </Field>
        <Field id="c-topic" label="Topic">
          <select id="c-topic" value={f.topic} onChange={set("topic")}>
            {TOPICS.map(([, label], i) => (
              <option key={label} value={String(i)}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="c-subject" label="Subject" error={err("subject")} wide={topic[0] !== "order"}>
          <input id="c-subject" required value={f.subject} onChange={set("subject")} placeholder={topic[1]} />
        </Field>
        {topic[0] === "order" && (
          <Field id="c-order" label="Order number" optional error={err("orderNumber")}>
            <input id="c-order" value={f.orderNumber} onChange={set("orderNumber")} placeholder="PW-100001" />
          </Field>
        )}
        <Field id="c-msg" label="Message" error={err("message")} wide>
          <textarea id="c-msg" required value={f.message} onChange={set("message")} placeholder="Tell us what you’re looking for." />
        </Field>
      </div>
      <div className="actions" style={{ marginTop: 22 }}>
        <button type="submit" className="button" disabled={pending}>
          <Send size={16} aria-hidden="true" /> {pending ? "Sending…" : "Send message"}
        </button>
        <span className="fine">
          Or write to <a className="inline-link" href={`mailto:${store.email}`}>{store.email}</a>
        </span>
      </div>
    </form>
  );
}
