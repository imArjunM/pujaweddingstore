import type { Metadata } from "next";
import CartView from "@/components/cart-view";
import { PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Your Bag", description: "Review your items and service enquiries, then check out securely.", robots: { index: false } };

export default function CartPage() {
  return (
    <main id="main">
      <PageHero eyebrow="Your bag" title="Your bag" intro="Review your items before checking out, and send any service enquiries to the team." trail={[{ label: "Bag" }]} />
      <section className="container section section--tight">
        <CartView />
      </section>
    </main>
  );
}
