"use client";
import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main id="main" className="container not-found">
      <span className="eyebrow">A moment of pause</span>
      <h1 className="h-display">This page is taking a moment.</h1>
      <p className="lede">Something didn’t load as expected. Please try again.</p>
      <div className="actions" style={{ justifyContent: "center" }}>
        <button className="button" onClick={() => reset()}>Try again</button>
        <Link className="button button--outline" href="/">Return home</Link>
      </div>
    </main>
  );
}
