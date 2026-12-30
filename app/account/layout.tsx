import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountShell } from "@/components/account/shell";
import { PageHero } from "@/components/ui";

export const metadata: Metadata = { title: { default: "Your account", template: "%s | Your account" }, robots: { index: false } };

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main">
      <PageHero eyebrow="Account" title="Your account" intro="Orders, service enquiries, addresses and the pieces you’ve saved." trail={[{ label: "Account" }]} />
      <section className="container section section--tight">
        <Suspense fallback={<p className="copy">Loading your account…</p>}>
          <AccountShell>{children}</AccountShell>
        </Suspense>
      </section>
    </main>
  );
}
