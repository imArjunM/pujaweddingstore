import type { Metadata } from "next";
import { Suspense } from "react";
import SearchResults from "@/components/search-results";

export const metadata: Metadata = { title: "Search", description: "Search puja and wedding collections, occasions, services and items from Puja & Wedding Store." };

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <main id="main" className="container not-found">
          <span className="eyebrow">Search</span>
          <p className="copy">Preparing search…</p>
        </main>
      }
    >
      <SearchResults />
    </Suspense>
  );
}
