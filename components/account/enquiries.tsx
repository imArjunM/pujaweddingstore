"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarHeart } from "lucide-react";
import { FormError } from "@/components/forms";
import { enquiryApi } from "@/lib/api/services";
import { getErrorMessage } from "@/lib/api/errors";
import { formatDate, formatMoney } from "@/lib/format";
import { ENQUIRY_STATUS_LABEL, EVENT_TYPES } from "@/lib/types";
import { Empty, Loading, StatusPill, humanize } from "./common";

const eventLabel = (t: string) => EVENT_TYPES.find(([v]) => v === t)?.[1] ?? humanize(t);
const STEPS = ["new", "contacted", "quote_sent", "booked", "completed"];

export function EnquiryList() {
  const q = useQuery({ queryKey: ["enquiries", "mine"], queryFn: enquiryApi.mine });
  return (
    <section>
      <div className="account-head">
        <h2>Service enquiries</h2>
        <Link className="text-link" href="/services">
          New enquiry
        </Link>
      </div>
      {q.isPending ? (
        <Loading what="your enquiries" />
      ) : q.isError ? (
        <FormError message={getErrorMessage(q.error)} />
      ) : !q.data.length ? (
        <Empty
          icon={<CalendarHeart className="empty__icon" strokeWidth={1} aria-hidden="true" />}
          title="No enquiries yet."
          text="Add the wedding or event services you need to an enquiry and send your date, venue and guest numbers. Enquiries sent with this email appear here."
          href="/services"
          cta="Browse services"
        />
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Enquiry</th>
              <th>Occasion</th>
              <th>Event date</th>
              <th>Quotation</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {q.data.map((e) => (
              <tr key={e.enquiryNumber}>
                <td>
                  <Link href={`/account/enquiries/${e.enquiryNumber}`}>{e.enquiryNumber}</Link>
                </td>
                <td>
                  {eventLabel(e.eventType)}
                  <small className="small" style={{ display: "block" }}>
                    {e.services.map((s) => s.title).join(", ")}
                  </small>
                </td>
                <td>{e.eventDate ? formatDate(e.eventDate) : "To confirm"}</td>
                <td>{e.quote ? formatMoney(e.quote.amount) : "—"}</td>
                <td>
                  <StatusPill status={e.status} label={ENQUIRY_STATUS_LABEL[e.status]} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export function EnquiryDetail({ number }: { number: string }) {
  const client = useQueryClient();
  const q = useQuery({ queryKey: ["enquiries", "detail", number], queryFn: () => enquiryApi.get(number) });
  const cancel = useMutation({
    mutationFn: () => enquiryApi.cancel(number),
    onSuccess: (e) => {
      client.setQueryData(["enquiries", "detail", number], e);
      void client.invalidateQueries({ queryKey: ["enquiries", "mine"] });
    },
  });
  if (q.isPending) return <Loading what="the enquiry" />;
  if (q.isError) return <FormError message={getErrorMessage(q.error)} />;
  const e = q.data;
  const step = STEPS.indexOf(e.status);
  const canCancel = ["new", "contacted", "quote_sent"].includes(e.status);
  const venue = [e.venue?.name, e.venue?.city, e.venue?.state].filter(Boolean).join(", ");

  return (
    <section style={{ display: "grid", gap: 28 }}>
      <Link className="text-link" href="/account/enquiries" style={{ justifySelf: "start" }}>
        <ArrowLeft size={14} aria-hidden="true" /> All enquiries
      </Link>
      <div className="account-head" style={{ marginBottom: 0 }}>
        <h2>
          {eventLabel(e.eventType)} · {e.enquiryNumber}
        </h2>
        <StatusPill status={e.status} label={ENQUIRY_STATUS_LABEL[e.status]} />
      </div>

      {e.status !== "cancelled" && (
        <ol className="progress" aria-label="Enquiry progress">
          {STEPS.map((s, i) => (
            <li key={s} data-done={i <= step ? "true" : undefined} aria-current={i === step ? "step" : undefined}>
              {ENQUIRY_STATUS_LABEL[s]}
            </li>
          ))}
        </ol>
      )}

      <div className="account-grid">
        <div style={{ display: "grid", gap: "var(--gap)" }}>
          <div className="panel">
            <p className="panel__title">Your event</p>
            <dl className="kv" style={{ marginTop: 14 }}>
              <dt>Services</dt>
              <dd>{e.services.map((s) => s.title).join(", ")}</dd>
              <dt>Date</dt>
              <dd>{e.eventDate ? formatDate(e.eventDate, { dateStyle: "full" }) : "To confirm"}</dd>
              {e.guests ? (
                <>
                  <dt>Guests</dt>
                  <dd>{e.guests}</dd>
                </>
              ) : null}
              {venue && (
                <>
                  <dt>Venue</dt>
                  <dd>{venue}</dd>
                </>
              )}
              {e.budget && (
                <>
                  <dt>Budget</dt>
                  <dd>{e.budget}</dd>
                </>
              )}
              {e.message && (
                <>
                  <dt>Your note</dt>
                  <dd style={{ whiteSpace: "pre-line" }}>{e.message}</dd>
                </>
              )}
            </dl>
          </div>
          <div className="panel">
            <p className="panel__title">Updates from the team</p>
            {e.updates && e.updates.length ? (
              <ol className="log" style={{ marginTop: 14 }}>
                {[...e.updates].reverse().map((u, i) => (
                  <li key={i}>
                    <span style={{ whiteSpace: "pre-line" }}>{u.body}</span>
                    <small>
                      {u.name ? `${u.name} · ` : ""}
                      {formatDate(u.at, { dateStyle: "medium", timeStyle: "short" })}
                    </small>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="small" style={{ marginTop: 10 }}>
                The team will post updates here and email you. Expect to hear back within one business day.
              </p>
            )}
          </div>
        </div>
        <div style={{ display: "grid", gap: "var(--gap)" }}>
          <div className="panel panel--sand">
            <p className="panel__title">Quotation</p>
            {e.quote ? (
              <>
                <p className="price price--lg" style={{ marginTop: 10 }}>
                  {formatMoney(e.quote.amount)}
                </p>
                {e.quote.details && (
                  <p className="small" style={{ whiteSpace: "pre-line", marginTop: 10 }}>
                    {e.quote.details}
                  </p>
                )}
                {e.quote.sentAt && <p className="fine" style={{ marginTop: 10 }}>Sent {formatDate(e.quote.sentAt)}</p>}
                {e.billing && (
                  <div className="summary__rows" style={{ marginTop: 14 }}>
                    <div className="summary__row">
                      <span>Received</span>
                      <span>{formatMoney(e.billing.paid)}</span>
                    </div>
                    <div className="summary__row">
                      <span>Balance</span>
                      <span>{e.billing.balance === null ? "—" : formatMoney(e.billing.balance)}</span>
                    </div>
                  </div>
                )}
                {e.status === "quote_sent" && (
                  <p className="small" style={{ marginTop: 12 }}>
                    To accept, reply to the quotation email or call the store — the team will confirm your booking and deposit.
                  </p>
                )}
              </>
            ) : (
              <p className="small" style={{ marginTop: 10 }}>
                No quotation yet. The team sends one once they’ve confirmed the details with you.
              </p>
            )}
          </div>
          {e.payments && e.payments.length > 0 && (
            <div className="panel">
              <p className="panel__title">Payments received</p>
              <ul className="plain-list" style={{ display: "grid", gap: 8, marginTop: 12 }}>
                {e.payments.map((p, i) => (
                  <li key={i} className="summary__row">
                    <span>
                      {formatDate(p.receivedAt)} · {humanize(p.mode === "upi" ? "e-Transfer" : p.mode)}
                    </span>
                    <span>{formatMoney(p.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="actions">
            {canCancel && (
              <button
                type="button"
                className="button button--outline button--sm"
                disabled={cancel.isPending}
                onClick={() => {
                  if (window.confirm(`Cancel enquiry ${e.enquiryNumber}?`)) cancel.mutate();
                }}
              >
                {cancel.isPending ? "Cancelling…" : "Cancel enquiry"}
              </button>
            )}
            <Link className="text-link" href="/contact">
              Contact the team
            </Link>
          </div>
          <FormError message={cancel.error ? getErrorMessage(cancel.error) : null} />
        </div>
      </div>
    </section>
  );
}
