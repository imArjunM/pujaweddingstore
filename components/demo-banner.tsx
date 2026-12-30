"use client";

import { DEMO_LOGIN } from "@/lib/demo/flag";

/** Shown on every page of the prototype so nobody mistakes it for the live shop. */
export function DemoBanner() {
  const reset = () => {
    if (!window.confirm("Start the prototype again with the sample data? Your test orders, bag and account changes in this browser will be cleared.")) return;
    // Clearing the stored prototype data makes lib/demo/services.ts start again from the sample data.
    for (const key of ["pws-demo-db.v1", "pws-cart.v1", "pws-enquiry", "pws-saved", "pws-recent"]) window.localStorage.removeItem(key);
    window.location.href = "/";
  };
  return (
    <div className="demo-banner" role="note">
      <div className="container demo-banner__inner">
        <span>
          <strong>Prototype</strong> · sample data, no real orders or payments<span className="demo-banner__login"> · sign in as <code>{DEMO_LOGIN.email}</code> / <code>{DEMO_LOGIN.password}</code></span>
        </span>
        <button type="button" onClick={reset}>
          Reset demo
        </button>
      </div>
    </div>
  );
}
