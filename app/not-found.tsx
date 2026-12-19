import Link from "next/link";
import { Motif } from "@/components/art";

export default function NotFound() {
  return (
    <main id="main" className="container not-found">
      <Motif name="diya" className="not-found__art" strokeWidth={2.4} />
      <span className="eyebrow">Page not found</span>
      <h1 className="h-display">Let’s find another way.</h1>
      <p className="lede">That page isn’t part of this collection. Try searching, or start again from the home page.</p>
      <div className="actions" style={{ justifyContent: "center" }}>
        <Link className="button" href="/">Return home</Link>
        <Link className="button button--outline" href="/search">Search the store</Link>
      </div>
    </main>
  );
}
