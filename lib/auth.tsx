"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { isApiError } from "@/lib/api/errors";
import { setAuthFailureHandler } from "@/lib/api/session-events";
import { authApi } from "@/lib/api/services";
import type { Customer } from "@/lib/types";

export const ME_KEY = ["me"] as const;

type AuthStatus = "loading" | "authenticated" | "guest";

interface AuthApi {
  user: Customer | null;
  status: AuthStatus;
  /** Call after any endpoint that signs the customer in. */
  setUser: (user: Customer) => void;
  signOut: () => Promise<void>;
  refresh: () => Promise<unknown>;
}

const AuthContext = createContext<AuthApi | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  // Session cookies live on the API domain, so identity is resolved in the browser only.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const me = useQuery({
    queryKey: ME_KEY,
    enabled: mounted,
    staleTime: 5 * 60_000,
    retry: false,
    queryFn: async () => {
      try {
        return await authApi.me();
      } catch (error) {
        if (isApiError(error) && (error.status === 401 || error.status === 403)) return null;
        throw error;
      }
    },
  });

  useEffect(
    () =>
      setAuthFailureHandler(() => {
        queryClient.setQueryData(ME_KEY, null);
      }),
    [queryClient],
  );

  const setUser = useCallback((user: Customer) => queryClient.setQueryData(ME_KEY, user), [queryClient]);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      queryClient.setQueryData(ME_KEY, null);
      queryClient.removeQueries({ queryKey: ["cart"] });
      queryClient.removeQueries({ queryKey: ["orders"] });
      queryClient.removeQueries({ queryKey: ["addresses"] });
      queryClient.removeQueries({ queryKey: ["enquiries"] });
    }
  }, [queryClient]);

  const user = me.data ?? null;
  // A network failure on /me should not lock the shopper into a spinner.
  const status: AuthStatus = !mounted || me.isPending ? "loading" : user ? "authenticated" : "guest";

  const value = useMemo<AuthApi>(
    () => ({ user, status, setUser, signOut, refresh: () => me.refetch() }),
    [user, status, setUser, signOut, me],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
