"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Plus } from "lucide-react";
import { Field, FormError, fieldError } from "@/components/forms";
import { addressApi } from "@/lib/api/services";
import { getErrorMessage, isApiError } from "@/lib/api/errors";
import { useAuth } from "@/lib/auth";
import { PROVINCES, formatPostalCode } from "@/lib/region";
import type { Address, AddressInput } from "@/lib/types";
import { Empty, Loading } from "./common";

export const ADDRESSES_KEY = ["addresses"] as const;

export function useAddresses() {
  return useQuery({ queryKey: ADDRESSES_KEY, queryFn: addressApi.list });
}

/** Add or edit a delivery address. Calls onSaved with the saved address. */
export function AddressForm({ address, onSaved, onCancel, submitLabel = "Save address" }: { address?: Address; onSaved: (a: Address) => void; onCancel?: () => void; submitLabel?: string }) {
  const { user } = useAuth();
  const client = useQueryClient();
  const [form, setForm] = useState({
    label: address?.label ?? "Home",
    fullName: address?.fullName ?? (user ? `${user.firstName} ${user.lastName}` : ""),
    phone: address?.phone ?? user?.phone ?? "",
    line1: address?.line1 ?? "",
    line2: address?.line2 ?? "",
    city: address?.city ?? "",
    state: address?.state ?? "ON",
    postalCode: address?.postalCode ?? "",
    isDefault: address?.isDefault ?? false,
  });
  const save = useMutation({
    mutationFn: async () => {
      const body: AddressInput = { ...form, line2: form.line2 || null, phone: form.phone || null, label: form.label || null };
      return address ? addressApi.update(address._id, body) : addressApi.create(body);
    },
    onSuccess: (res) => {
      client.setQueryData(ADDRESSES_KEY, res.addresses);
      onSaved(res.address);
    },
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });
  const err = (n: string) => fieldError(save.error, n);
  const general = save.error && !(isApiError(save.error) && save.error.fieldErrors) ? getErrorMessage(save.error) : null;

  return (
    <form
      className="form-stack"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
    >
      <FormError message={general} />
      <div className="form-grid">
        <Field id="ad-name" label="Full name" error={err("fullName")}>
          <input id="ad-name" autoComplete="name" required value={form.fullName} onChange={set("fullName")} />
        </Field>
        <Field id="ad-phone" label="Phone" error={err("phone")} hint="For delivery questions only">
          <input id="ad-phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} />
        </Field>
        <Field id="ad-line1" label="Street address" error={err("line1")} wide>
          <input id="ad-line1" autoComplete="address-line1" required value={form.line1} onChange={set("line1")} />
        </Field>
        <Field id="ad-line2" label="Apartment, unit, buzzer" optional wide>
          <input id="ad-line2" autoComplete="address-line2" value={form.line2} onChange={set("line2")} />
        </Field>
        <Field id="ad-city" label="City" error={err("city")}>
          <input id="ad-city" autoComplete="address-level2" required value={form.city} onChange={set("city")} />
        </Field>
        <Field id="ad-state" label="Province" error={err("state")}>
          <select id="ad-state" autoComplete="address-level1" value={form.state} onChange={set("state")}>
            {PROVINCES.map(([c, n]) => (
              <option key={c} value={c}>
                {n}
              </option>
            ))}
          </select>
        </Field>
        <Field id="ad-postal" label="Postal code" error={err("postalCode")}>
          <input id="ad-postal" autoComplete="postal-code" required value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: formatPostalCode(e.target.value) })} placeholder="L6P 2L1" />
        </Field>
        <Field id="ad-label" label="Label" optional>
          <input id="ad-label" value={form.label} onChange={set("label")} placeholder="Home, Work…" />
        </Field>
      </div>
      <label className="small" style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} /> Use as my default address
      </label>
      <div className="actions">
        <button className="button" type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="text-link" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export function AddressLines({ a }: { a: Pick<Address, "fullName" | "line1" | "line2" | "city" | "state" | "postalCode" | "phone"> }) {
  return (
    <address style={{ fontStyle: "normal", lineHeight: 1.6 }}>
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
  );
}

export function AddressBook() {
  const q = useAddresses();
  const client = useQueryClient();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const remove = useMutation({ mutationFn: (id: string) => addressApi.remove(id), onSuccess: (list) => client.setQueryData(ADDRESSES_KEY, list) });
  const makeDefault = useMutation({ mutationFn: (id: string) => addressApi.update(id, { isDefault: true }), onSuccess: (res) => client.setQueryData(ADDRESSES_KEY, res.addresses) });

  return (
    <section>
      <div className="account-head">
        <h2>Addresses</h2>
        {editing === null && (
          <button type="button" className="button button--sm" onClick={() => setEditing("new")}>
            <Plus size={14} aria-hidden="true" /> Add address
          </button>
        )}
      </div>
      {editing === "new" && (
        <div className="panel" style={{ marginBottom: 24 }}>
          <p className="panel__title" style={{ marginBottom: 16 }}>
            New address
          </p>
          <AddressForm onSaved={() => setEditing(null)} onCancel={() => setEditing(null)} />
        </div>
      )}
      <FormError message={remove.error ? getErrorMessage(remove.error) : null} />
      {q.isPending ? (
        <Loading what="addresses" />
      ) : !q.data?.length ? (
        editing === null && <Empty icon={<MapPin className="empty__icon" strokeWidth={1} aria-hidden="true" />} title="No addresses yet." text="Add a delivery address now, or at checkout." />
      ) : (
        <div className="grid grid--2">
          {q.data.map((a) =>
            editing === a._id ? (
              <div className="panel" key={a._id}>
                <AddressForm address={a} onSaved={() => setEditing(null)} onCancel={() => setEditing(null)} />
              </div>
            ) : (
              <div className="panel" key={a._id} style={{ display: "grid", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <p className="panel__title">{a.label || "Address"}</p>
                  {a.isDefault && <span className="status-pill status-pill--good">Default</span>}
                </div>
                <div className="small">
                  <AddressLines a={a} />
                </div>
                <div className="cart-item__links" style={{ marginTop: 0 }}>
                  <button type="button" onClick={() => setEditing(a._id)}>
                    Edit
                  </button>
                  {!a.isDefault && (
                    <button type="button" onClick={() => makeDefault.mutate(a._id)}>
                      Make default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm("Remove this address?")) remove.mutate(a._id);
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ),
          )}
        </div>
      )}
    </section>
  );
}
