"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { getErrorMessage } from "@/lib/api/errors";
import { cartApi, storeApi } from "@/lib/api/services";
import type { Cart, CartItemInput, CartLine } from "@/lib/types";
import { toast } from "@/lib/toast";
import { useAuth } from "./auth";

const CART_KEY = "pws-cart.v1";

export const EMPTY_CART: Cart = {
  lines: [],
  itemCount: 0,
  totals: { subtotal: 0, shipping: 0, tax: 0, discount: 0, total: 0, freeShippingThreshold: 150, minimumOrder: null },
  pricing: "retail",
  issues: [],
  canCheckout: false,
  belowMinimum: false,
};

function readItems(): CartItemInput[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.productId === "string" && i.quantity > 0) : [];
  } catch {
    return [];
  }
}

function writeItems(items: CartItemInput[]) {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    // storage full or disabled: the cart still works for this visit
  }
}

interface CartApi {
  cart: Cart;
  count: number;
  isLoading: boolean;
  isUpdating: boolean;
  add: (item: CartItemInput, name?: string) => Promise<boolean>;
  setQuantity: (line: CartLine, quantity: number) => Promise<void>;
  remove: (line: CartLine) => Promise<void>;
  clear: () => Promise<void>;
}

const CartContext = createContext<CartApi | null>(null);

/**
 * Guests keep their cart in this browser and the API prices it (/store/cart/quote), so
 * totals, stock and shipping are always real. Signed-in shoppers use the saved server
 * cart; whatever they collected as a guest is merged into it when they sign in.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const { user, status } = useAuth();
  const queryClient = useQueryClient();
  const signedIn = status === "authenticated";

  const [guestItems, setGuestItems] = useState<CartItemInput[]>([]);
  // Write storage only after reading it, or the empty first render would wipe the saved cart.
  const [hydrated, setHydrated] = useState(false);
  const [busy, setBusy] = useState(0);
  const [merging, setMerging] = useState(false);

  useEffect(() => {
    setGuestItems(readItems());
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setGuestItems(readItems());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => {
    if (hydrated) writeItems(guestItems);
  }, [guestItems, hydrated]);

  const serverKey = ["cart", user?.id] as const;
  const serverCart = useQuery({ queryKey: serverKey, queryFn: cartApi.get, enabled: signedIn });
  const guestQuote = useQuery({
    queryKey: ["cart", "guest", guestItems],
    queryFn: () => storeApi.quote(guestItems),
    enabled: status === "guest" && guestItems.length > 0,
    placeholderData: (previous) => previous,
  });

  // Merge the guest cart into the account once per sign-in.
  const mergedFor = useRef<string | null>(null);
  useEffect(() => {
    if (!signedIn || !user || !hydrated || mergedFor.current === user.id) return;
    mergedFor.current = user.id;
    const items = readItems();
    if (!items.length) return;
    setMerging(true);
    cartApi
      .merge(items)
      .then((cart) => {
        queryClient.setQueryData(["cart", user.id], cart);
        setGuestItems([]);
      })
      .catch(() => undefined)
      .finally(() => setMerging(false));
  }, [signedIn, user, hydrated, queryClient]);
  useEffect(() => {
    if (status === "guest") mergedFor.current = null;
  }, [status]);

  const setServerCart = useCallback((cart: Cart) => queryClient.setQueryData(["cart", user?.id], cart), [queryClient, user?.id]);
  const track = useCallback(async <T,>(task: () => Promise<T>) => {
    setBusy((n) => n + 1);
    try {
      return await task();
    } finally {
      setBusy((n) => n - 1);
    }
  }, []);

  const cart: Cart = signedIn ? (serverCart.data ?? EMPTY_CART) : guestItems.length ? (guestQuote.data ?? EMPTY_CART) : EMPTY_CART;

  const add = useCallback(
    async (item: CartItemInput, name?: string) => {
      try {
        if (signedIn) {
          setServerCart(await track(() => cartApi.add(item)));
        } else {
          // Price the new cart first, so an unavailable item is refused here rather than later.
          const next = (() => {
            const existing = guestItems.find((i) => i.productId === item.productId && i.variantId === item.variantId);
            return existing
              ? guestItems.map((i) => (i === existing ? { ...i, quantity: i.quantity + item.quantity } : i))
              : [...guestItems, item];
          })();
          const quoted = await track(() => storeApi.quote(next));
          queryClient.setQueryData(["cart", "guest", next], quoted);
          setGuestItems(next);
        }
        toast(name ? `${name} added to your bag` : "Added to your bag", "/cart", "View bag");
        return true;
      } catch (error) {
        toast.error(getErrorMessage(error));
        return false;
      }
    },
    [signedIn, setServerCart, track, guestItems, queryClient],
  );

  const setQuantity = useCallback(
    async (line: CartLine, quantity: number) => {
      if (quantity < 1) return;
      try {
        if (signedIn && line.itemId) setServerCart(await track(() => cartApi.setQuantity(line.itemId!, quantity)));
        else setGuestItems((prev) => prev.map((i) => (i.productId === line.productId && (i.variantId ?? null) === (line.variantId ?? null) ? { ...i, quantity } : i)));
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    },
    [signedIn, setServerCart, track],
  );

  const remove = useCallback(
    async (line: CartLine) => {
      try {
        if (signedIn && line.itemId) setServerCart(await track(() => cartApi.remove(line.itemId!)));
        else setGuestItems((prev) => prev.filter((i) => !(i.productId === line.productId && (i.variantId ?? null) === (line.variantId ?? null))));
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    },
    [signedIn, setServerCart, track],
  );

  const clear = useCallback(async () => {
    if (signedIn) setServerCart(await track(() => cartApi.clear()));
    else setGuestItems([]);
  }, [signedIn, setServerCart, track]);

  const value = useMemo<CartApi>(
    () => ({
      cart,
      count: cart.itemCount,
      isLoading: status === "loading" || merging || (signedIn ? serverCart.isPending : guestItems.length > 0 && guestQuote.isPending),
      isUpdating: busy > 0 || guestQuote.isFetching || serverCart.isFetching,
      add,
      setQuantity,
      remove,
      clear,
    }),
    [cart, status, merging, signedIn, serverCart.isPending, serverCart.isFetching, guestItems.length, guestQuote.isPending, guestQuote.isFetching, busy, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
