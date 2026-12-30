import type { Metadata } from "next";
import { Checkout } from "@/components/checkout";
import { PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <main id="main">
      <PageHero eyebrow="Checkout" title="Checkout" trail={[{ label: "Bag", href: "/cart" }, { label: "Checkout" }]} />
      <section className="container section section--tight">
        <Checkout />
      </section>
    </main>
  );
}
