"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { store } from "@/lib/content";

const TOPICS = ["Product question", "Wedding or event service", "Visiting the store", "An existing order", "Something else"];

export function ContactForm() {
  const [f, setF] = useState({ name: "", email: "", phone: "", topic: TOPICS[0], date: "", message: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const body = `Name: ${f.name}\nEmail: ${f.email}\nPhone: ${f.phone}\nTopic: ${f.topic}${f.date ? `\nEvent date: ${f.date}` : ""}\n\n${f.message}`;
  const href = `mailto:${store.email}?subject=${encodeURIComponent(`${f.topic}${f.name ? ` – ${f.name}` : ""}`)}&body=${encodeURIComponent(body)}`;

  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault();
        window.location.href = href;
      }}
    >
      <p className="panel__title">Send a message</p>
      <p className="small" style={{ marginBottom: 24 }}>
        This opens a pre-filled email to the store in your email app, so you can review it before sending.
      </p>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="c-name">Name</label>
          <input id="c-name" required autoComplete="name" value={f.name} onChange={set("name")} />
        </div>
        <div className="field">
          <label htmlFor="c-email">Email</label>
          <input id="c-email" type="email" required autoComplete="email" value={f.email} onChange={set("email")} />
        </div>
        <div className="field">
          <label htmlFor="c-phone">Phone (optional)</label>
          <input id="c-phone" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} />
        </div>
        <div className="field">
          <label htmlFor="c-topic">Topic</label>
          <select id="c-topic" value={f.topic} onChange={set("topic")}>
            {TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        {f.topic === "Wedding or event service" && (
          <div className="field field--wide">
            <label htmlFor="c-date">Event date</label>
            <input id="c-date" type="date" value={f.date} onChange={set("date")} />
          </div>
        )}
        <div className="field field--wide">
          <label htmlFor="c-msg">Message</label>
          <textarea id="c-msg" required value={f.message} onChange={set("message")} placeholder="Tell us what you’re looking for or planning." />
        </div>
      </div>
      <div className="actions" style={{ marginTop: 22 }}>
        <button type="submit" className="button">
          <Mail size={16} aria-hidden="true" /> Open email to send
        </button>
        <span className="fine">
          Or write to <a className="inline-link" href={`mailto:${store.email}`}>{store.email}</a>
        </span>
      </div>
    </form>
  );
}
