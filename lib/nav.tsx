"use client";

import { createContext, useContext, type ReactNode } from "react";
import { staticNav, type NavData } from "@/lib/content";

const NavContext = createContext<NavData>(staticNav);

/** Menus and search read the live collections the server loaded for this page. */
export function NavProvider({ value, children }: { value: NavData; children: ReactNode }) {
  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export const useNav = () => useContext(NavContext);
