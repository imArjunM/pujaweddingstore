import { OrderDetail } from "@/components/account/orders";
export const metadata = { title: "Order" };
export default async function Page({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  return <OrderDetail orderNumber={decodeURIComponent(orderNumber).toUpperCase()} />;
}
