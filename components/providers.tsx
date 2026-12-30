"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { AuthProvider } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";
import { NavProvider } from "@/lib/nav";
import type { NavData } from "@/lib/content";
import { isApiError } from "@/lib/api/errors";

export function Providers({ nav, children }: { nav: NavData; children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            // Never retry a "no" from the server; one retry for a network blip.
            retry: (count, error) => !(isApiError(error) && error.status && error.status < 500) && count < 1,
          },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <NavProvider value={nav}>
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
      </NavProvider>
    </QueryClientProvider>
  );
}
