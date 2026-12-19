import type { Metadata } from "next";
import CartView from "@/components/cart-view";
import { PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Your Bag", description: "Review the items and service enquiries you’ve gathered, then continue to the official store checkout.", robots: { index: false } };

export default function CartPage() {
  return (
    <main id="main">
      <PageHero eyebrow="Your bag" title="Your bag" intro="Review what you’ve gathered. Checkout and payment happen on the official Puja & Wedding Store website." trail={[{ label: "Bag" }]} />
      <section className="container section section--tight">
        <CartView />
      </section>
    </main>
  );
}
