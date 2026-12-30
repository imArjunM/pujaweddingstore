import type { Metadata } from "next";
import { PayOrder } from "@/components/pay";
import { PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Payment", robots: { index: false } };

export default async function PayPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const n = decodeURIComponent(orderNumber).toUpperCase();
  return (
    <main id="main">
      <PageHero eyebrow="Checkout" title="Payment" trail={[{ label: "Bag", href: "/cart" }, { label: "Payment" }]} />
      <section className="container section section--tight">
        <PayOrder orderNumber={n} />
      </section>
    </main>
  );
}
