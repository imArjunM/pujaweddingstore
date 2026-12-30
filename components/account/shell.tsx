"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { CalendarHeart, Heart, History, LayoutGrid, LogOut, MapPin, Package, UserRound } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useList } from "@/lib/store";
import { AuthPanel } from "./auth-panel";

const NAV = [
  { href: "/account", label: "Overview", icon: LayoutGrid, match: (p: string, tab: string | null) => p === "/account" && !tab },
  { href: "/account/orders", label: "Orders", icon: Package, match: (p: string) => p.startsWith("/account/orders") },
  { href: "/account/enquiries", label: "Service enquiries", icon: CalendarHeart, match: (p: string) => p.startsWith("/account/enquiries") },
  { href: "/account/addresses", label: "Addresses", icon: MapPin, match: (p: string) => p.startsWith("/account/addresses") },
  { href: "/account?tab=saved", label: "Saved items", icon: Heart, match: (p: string, tab: string | null) => p === "/account" && tab === "saved" },
  { href: "/account?tab=recent", label: "Recently viewed", icon: History, match: (p: string, tab: string | null) => p === "/account" && tab === "recent" },
  { href: "/account/profile", label: "Profile & password", icon: UserRound, match: (p: string) => p.startsWith("/account/profile") },
] as const;

/**
 * Account pages: sign-in for guests (saved and recently viewed stay open to everyone,
 * because they live in this browser), side navigation for signed-in customers.
 */
export function AccountShell({ children }: { children: ReactNode }) {
  const { status, user, signOut } = useAuth();
  const pathname = usePathname();
  const params = useSearchParams();
  const tab = params.get("tab");
  const saved = useList("saved").length;
  const recent = useList("recent").length;
  const openToGuests = pathname === "/account" && (tab === "saved" || tab === "recent");

  if (status === "loading")
    return (
      <div className="empty" aria-busy="true">
        <p className="copy">Loading your account…</p>
      </div>
    );

  if (status === "guest" && !openToGuests) {
    const next = `${pathname}${params.toString() ? `?${params}` : ""}`;
    return (
      <div style={{ display: "grid", gap: 32 }}>
        <AuthPanel next={pathname === "/account" ? params.get("next") ?? undefined : next} />
        <div className="tiles">
          <Link className="tile" href="/account?tab=saved">
            <Heart size={28} strokeWidth={1.4} aria-hidden="true" />
            <h3>Saved · {saved}</h3>
            <p>Pieces and services you’ve kept for later, in this browser.</p>
          </Link>
          <Link className="tile" href="/account?tab=recent">
            <History size={28} strokeWidth={1.4} aria-hidden="true" />
            <h3>Viewed · {recent}</h3>
            <p>Pick up where you left off.</p>
          </Link>
          <Link className="tile" href="/cart">
            <Package size={28} strokeWidth={1.4} aria-hidden="true" />
            <h3>Your bag</h3>
            <p>Review items before you check out.</p>
          </Link>
        </div>
      </div>
    );
  }

  const counts: Record<string, number> = { "/account?tab=saved": saved, "/account?tab=recent": recent };

  return (
    <div className="account">
      <aside className="account__side">
        {user && (
          <div className="account__hello">
            <span className="account__avatar" aria-hidden="true">
              {(user.firstName[0] ?? "").toUpperCase()}
              {(user.lastName[0] ?? "").toUpperCase()}
            </span>
            <span>
              <strong>
                {user.firstName} {user.lastName}
              </strong>
              <small>{user.email}</small>
            </span>
          </div>
        )}
        <nav className="account__nav" aria-label="Account sections">
          {NAV.filter((n) => user || n.href.includes("tab=")).map((n) => (
            <Link key={n.href} href={n.href} aria-current={n.match(pathname, tab) ? "true" : undefined}>
              <n.icon size={18} aria-hidden="true" /> {n.label}
              {counts[n.href] ? <span className="count">{counts[n.href]}</span> : null}
            </Link>
          ))}
          {user ? (
            <button type="button" onClick={() => void signOut()}>
              <LogOut size={18} aria-hidden="true" /> Sign out
            </button>
          ) : (
            <Link href="/account">
              <UserRound size={18} aria-hidden="true" /> Sign in
            </Link>
          )}
        </nav>
      </aside>
      <div>{children}</div>
    </div>
  );
}
