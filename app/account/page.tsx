import type { Metadata } from "next";
import { Suspense } from "react";
import AccountView from "@/components/account-view";
import { PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Your Account", description: "Saved items, recently viewed pieces and links to your orders on the official Puja & Wedding Store.", robots: { index: false } };

export default function AccountPage() {
  return (
    <main id="main">
      <PageHero eyebrow="Account" title="Your account" intro="Everything you’ve saved and viewed, plus quick links to your orders and details on the official store." trail={[{ label: "Account" }]} />
      <section className="container section section--tight">
        <Suspense fallback={<p className="copy">Loading your account…</p>}>
          <AccountView />
        </Suspense>
      </section>
    </main>
  );
}
