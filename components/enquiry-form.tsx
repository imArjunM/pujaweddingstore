"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Send } from "lucide-react";
import { enquiryApi, type EnquiryInput } from "@/lib/api/services";
import { getErrorMessage } from "@/lib/api/errors";
import { useAuth } from "@/lib/auth";
import { lists, type ListItem } from "@/lib/store";
import { PROVINCES } from "@/lib/region";
import { EVENT_TYPES } from "@/lib/types";
import { Field, FormError, fieldError } from "@/components/forms";

const OBJECT_ID = /^[a-f0-9]{24}$/i;

/** Sends the services on the enquiry list, with the event details, to the store's enquiry desk. */
export function EnquiryForm({ services, onSent }: { services: ListItem[]; onSent?: (number: string) => void }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    eventType: "wedding",
    eventDate: "",
    guests: "",
    venueName: "",
    city: "",
    state: "ON",
    budget: "",
    message: "",
  });
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  // Prefill from the account the first time it is known.
  const [prefilled, setPrefilled] = useState(false);
  if (user && !prefilled) {
    setPrefilled(true);
    setForm((f) => ({ ...f, name: f.name || `${user.firstName} ${user.lastName}`.trim(), email: f.email || user.email, phone: f.phone || user.phone || "" }));
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    // Services from the live catalogue carry their id; anything else is sent by name.
    const serviceIds = services.map((s) => s.id).filter((id): id is string => Boolean(id && OBJECT_ID.test(id)));
    const other = services.filter((s) => !(s.id && OBJECT_ID.test(s.id))).map((s) => s.title);
    const body: EnquiryInput = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      serviceIds,
      otherServices: other.join(", ") || undefined,
      eventType: form.eventType,
      eventDate: form.eventDate || undefined,
      guests: form.guests ? Number(form.guests) : null,
      venueName: form.venueName || undefined,
      city: form.city || undefined,
      state: form.state || undefined,
      budget: form.budget || undefined,
      message: form.message || undefined,
    };
    try {
      const { enquiry } = await enquiryApi.submit(body);
      setSent(enquiry.enquiryNumber);
      onSent?.(enquiry.enquiryNumber);
      services.forEach((s) => lists.remove("enquiry", s.slug));
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  };

  if (sent) return <EnquirySent number={sent} />;

  const err = (...n: string[]) => fieldError(error, ...n);
  const generic = error && !Object.keys((error as { fieldErrors?: object }).fieldErrors ?? {}).length ? getErrorMessage(error) : null;

  return (
    <form className="panel panel--sand" onSubmit={submit} noValidate>
      <p className="panel__title">Tell us about your occasion</p>
      <p className="small" style={{ marginBottom: 20 }}>
        The team replies within one business day to confirm availability, options and a quotation.
      </p>
      <FormError message={generic ?? err("serviceIds")} />
      <div className="form-grid" style={{ marginTop: generic || err("serviceIds") ? 16 : 0 }}>
        <Field id="eq-name" label="Your name" error={err("name")}>
          <input id="eq-name" autoComplete="name" required value={form.name} onChange={set("name")} />
        </Field>
        <Field id="eq-phone" label="Phone" error={err("phone")}>
          <input id="eq-phone" type="tel" autoComplete="tel" required value={form.phone} onChange={set("phone")} />
        </Field>
        <Field id="eq-email" label="Email" error={err("email")} wide>
          <input id="eq-email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} />
        </Field>
        <Field id="eq-type" label="Occasion">
          <select id="eq-type" value={form.eventType} onChange={set("eventType")}>
            {EVENT_TYPES.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        <Field id="eq-date" label="Event date" optional error={err("eventDate")}>
          <input id="eq-date" type="date" min={new Date().toISOString().slice(0, 10)} value={form.eventDate} onChange={set("eventDate")} />
        </Field>
        <Field id="eq-guests" label="Approx. guests" optional error={err("guests")}>
          <input id="eq-guests" type="number" min={0} inputMode="numeric" value={form.guests} onChange={set("guests")} />
        </Field>
        <Field id="eq-budget" label="Budget" optional hint="A range is fine, e.g. $3,000–5,000">
          <input id="eq-budget" value={form.budget} onChange={set("budget")} />
        </Field>
        <Field id="eq-venue" label="Venue" optional wide>
          <input id="eq-venue" value={form.venueName} onChange={set("venueName")} placeholder="Banquet hall, temple, home…" />
        </Field>
        <Field id="eq-city" label="City" optional>
          <input id="eq-city" autoComplete="address-level2" value={form.city} onChange={set("city")} />
        </Field>
        <Field id="eq-state" label="Province" error={err("state")}>
          <select id="eq-state" value={form.state} onChange={set("state")}>
            {PROVINCES.map(([c, n]) => (
              <option key={c} value={c}>
                {n}
              </option>
            ))}
          </select>
        </Field>
        <Field id="eq-msg" label="Anything else" optional wide error={err("message")}>
          <textarea id="eq-msg" value={form.message} onChange={set("message")} placeholder="Colours, themes, timings, photos you like…" />
        </Field>
      </div>
      <div className="actions" style={{ marginTop: 20 }}>
        <button className="button" type="submit" disabled={pending || services.length === 0}>
          <Send size={16} aria-hidden="true" /> {pending ? "Sending…" : "Send enquiry"}
        </button>
        <Link className="text-link" href="/services">
          Add another service
        </Link>
      </div>
    </form>
  );
}

/** Shown once an enquiry is in. */
export function EnquirySent({ number }: { number: string }) {
  const { user } = useAuth();
  return (
    <div className="panel panel--sand confirm" role="status">
      <CheckCircle2 size={32} strokeWidth={1.4} aria-hidden="true" />
      <p className="panel__title">Enquiry {number} received</p>
      <p className="copy">Thank you. The team will be in touch within one business day, and a copy is on its way to your email.</p>
      <div className="actions">
        {user ? (
          <Link className="button" href={`/account/enquiries/${number}`}>
            Follow this enquiry
          </Link>
        ) : (
          <Link className="button button--outline" href="/account?mode=register">
            Create an account to follow it
          </Link>
        )}
        <Link className="text-link" href="/services">
          Browse more services
        </Link>
      </div>
    </div>
  );
}
