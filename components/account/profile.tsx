"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Field, FormError, fieldError } from "@/components/forms";
import { authApi } from "@/lib/api/services";
import { getErrorMessage, isApiError } from "@/lib/api/errors";
import { useAuth } from "@/lib/auth";
import { toast } from "@/lib/toast";

export function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ firstName: user?.firstName ?? "", lastName: user?.lastName ?? "", phone: user?.phone ?? "" });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const save = useMutation({
    mutationFn: () => authApi.updateProfile({ ...form, phone: form.phone || null }),
    onSuccess: (u) => {
      setUser(u);
      toast("Profile saved");
    },
  });
  const change = useMutation({
    mutationFn: () => authApi.changePassword(pw),
    onSuccess: () => {
      setPw({ currentPassword: "", newPassword: "" });
      toast("Password changed");
    },
  });
  const general = (e: unknown) => (e && !(isApiError(e) && e.fieldErrors) ? getErrorMessage(e) : null);

  return (
    <section style={{ display: "grid", gap: "var(--gap)" }}>
      <div className="account-head" style={{ marginBottom: 0 }}>
        <h2>Profile &amp; password</h2>
      </div>
      <form
        className="panel form-stack"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
      >
        <p className="panel__title">Your details</p>
        <FormError message={general(save.error)} />
        <div className="form-grid">
          <Field id="pf-first" label="First name" error={fieldError(save.error, "firstName")}>
            <input id="pf-first" autoComplete="given-name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
          </Field>
          <Field id="pf-last" label="Last name" error={fieldError(save.error, "lastName")}>
            <input id="pf-last" autoComplete="family-name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
          </Field>
          <Field id="pf-email" label="Email" hint="Contact the store to change your sign-in email.">
            <input id="pf-email" value={user?.email ?? ""} readOnly disabled />
          </Field>
          <Field id="pf-phone" label="Phone" optional error={fieldError(save.error, "phone")}>
            <input id="pf-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </Field>
        </div>
        <div>
          <button className="button" type="submit" disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save details"}
          </button>
        </div>
      </form>
      <form
        className="panel form-stack"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          change.mutate();
        }}
      >
        <p className="panel__title">Change password</p>
        <FormError message={general(change.error)} />
        <div className="form-grid">
          <Field id="pw-current" label="Current password" error={fieldError(change.error, "currentPassword")}>
            <input id="pw-current" type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          </Field>
          <Field id="pw-new" label="New password" error={fieldError(change.error, "newPassword")} hint="At least 8 characters, including a letter and a number.">
            <input id="pw-new" type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
          </Field>
        </div>
        <div>
          <button className="button button--outline" type="submit" disabled={change.isPending || !pw.currentPassword || !pw.newPassword}>
            {change.isPending ? "Changing…" : "Change password"}
          </button>
        </div>
      </form>
    </section>
  );
}
