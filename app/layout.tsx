import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "./globals.css";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Toaster } from "@/components/client";

export const metadata: Metadata = {
  title: { default: "Puja & Wedding Store — Traditions, Thoughtfully Celebrated", template: "%s | Puja & Wedding Store" },
  description: "Discover puja essentials, wedding collections and celebration services from Puja & Wedding Store in Brampton, Ontario.",
  icons: { icon: "/icon.png" },
  openGraph: { type: "website", siteName: "Puja & Wedding Store", title: "Traditions, Thoughtfully Celebrated", description: "Puja essentials and wedding celebrations, rooted in family heritage." },
};

export const viewport: Viewport = { themeColor: "#742c2a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <Toaster />
      </body>
    </html>
  );
}
