"use client";

import { DEMO_LOGIN } from "@/lib/demo/flag";

/** Shown on every page of the prototype so nobody mistakes it for the live shop. */
export function DemoBanner() {
  const reset = () => {
    if (!window.confirm("Start the prototype again with the sample data? Test orders, enquiries and changes made in this browser — in the shop and the admin dashboard — will be cleared.")) return;
    // Clearing the stored prototype data makes lib/demo/services.ts start again from the sample data.
    for (const key of ["pws-demo-db.v2", "pws-demo-admin.v1", "pws-demo-epoch", "pws-cart.v1", "pws-enquiry", "pws-saved", "pws-recent"]) window.localStorage.removeItem(key);
    window.location.href = "/";
  };
  return (
    <div className="demo-banner" role="note">
      <div className="container demo-banner__inner">
        <span>
          <strong>Prototype</strong> · sample data, no real orders or payments<span className="demo-banner__login"> · sign in as <code>{DEMO_LOGIN.email}</code> / <code>{DEMO_LOGIN.password}</code></span>
        </span>
        <span className="demo-banner__actions">
          <a href="/admin" target="_blank" rel="noreferrer">
            Admin dashboard ↗
          </a>
          <button type="button" onClick={reset}>
            Reset demo
          </button>
        </span>
      </div>
    </div>
  );
}
