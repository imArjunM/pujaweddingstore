"use client";

import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { isApiError, type FieldErrors } from "@/lib/api/errors";

/** First message for a field from an API validation error (supports "a.b" paths). */
export function fieldError(error: unknown, ...names: string[]): string | undefined {
  if (!isApiError(error) || !error.fieldErrors) return undefined;
  const fe: FieldErrors = error.fieldErrors;
  for (const n of names) {
    const hit = fe[n] ?? fe[`body.${n}`];
    if (hit?.length) return hit[0];
  }
  return undefined;
}

export function Field({ id, label, error, hint, wide, children, optional }: { id: string; label: string; error?: string; hint?: string; wide?: boolean; optional?: boolean; children: ReactNode }) {
  return (
    <div className={`field${wide ? " field--wide" : ""}${error ? " field--error" : ""}`}>
      <label htmlFor={id}>
        {label}
        {optional && <span className="field__optional"> (optional)</span>}
      </label>
      {children}
      {error ? (
        <span className="field__error" id={`${id}-error`} role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="field__hint">{hint}</span>
      ) : null}
    </div>
  );
}

export function FormError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <p className="form-error" role="alert">
      <AlertCircle size={16} aria-hidden="true" /> {message}
    </p>
  );
}
