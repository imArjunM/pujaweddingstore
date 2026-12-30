import type { NextConfig } from "next";

/**
 * Prototype build (NEXT_PUBLIC_DEMO_MODE=1): the catalogue and every API call are answered
 * from sample data in lib/demo/, so the site runs anywhere (e.g. a Vercel preview) with no
 * API, database or payment provider. Production builds never include those modules.
 */
const demo = process.env.NEXT_PUBLIC_DEMO_MODE === "1";
const demoAliases = {
  "@/lib/catalog": "./lib/demo/catalog.ts",
  "@/lib/api/services": "./lib/demo/services.ts",
};

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // A self-contained server bundle for the Docker image (node server.js). Vercel packages the app itself.
  output: process.env.VERCEL ? undefined : "standalone",
  turbopack: { resolveAlias: demo ? demoAliases : {} },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self)" },
        ],
      },
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
};

export default nextConfig;
