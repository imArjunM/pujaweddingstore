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
import { Providers } from "@/components/providers";
import { DemoBanner } from "@/components/demo-banner";
import { DEMO } from "@/lib/demo/flag";
import { getNavigation } from "@/lib/catalog";
import type { NavData } from "@/lib/content";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")),
  // The prototype is a preview: keep it out of search engines.
  ...(DEMO ? { robots: { index: false, follow: false } } : {}),
  title: { default: "Puja & Wedding Store — Traditions, Thoughtfully Celebrated", template: "%s | Puja & Wedding Store" },
  description: "Discover puja essentials, wedding collections and celebration services from Puja & Wedding Store in Brampton, Ontario.",
  icons: { icon: "/icon.png" },
  openGraph: { type: "website", siteName: "Puja & Wedding Store", title: "Traditions, Thoughtfully Celebrated", description: "Puja essentials and wedding celebrations, rooted in family heritage." },
};

export const viewport: Viewport = { themeColor: "#344538", width: "device-width", initialScale: 1 };

async function loadNav(): Promise<NavData> {
  const n = await getNavigation();
  const asCollection = (c: { name: string; slug: string; description: string | null; keywords: string }) => ({ title: c.name, slug: c.slug, description: c.description ?? "", keywords: c.keywords });
  return {
    puja: n.puja.map(asCollection),
    wedding: n.wedding.map(asCollection),
    occasions: n.occasions.map(asCollection),
    services: n.services.map((s) => ({ title: s.title, slug: s.slug, description: s.summary ?? "", keywords: s.keywords })),
    articles: n.articles.map((a) => ({ title: a.title, slug: a.slug, dek: a.dek })),
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nav = await loadNav();
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Providers nav={nav}>
          {DEMO && <DemoBanner />}
          <SiteHeader />
          {children}
          <SiteFooter />
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
