import { EnquiryDetail } from "@/components/account/enquiries";
export const metadata = { title: "Enquiry" };
export default async function Page({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  return <EnquiryDetail number={decodeURIComponent(number).toUpperCase()} />;
}
