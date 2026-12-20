"use client";

import { createContext, useCallback, useContext } from "react";

// Photos replaced from the dashboard: original path -> uploaded copy.
const Ctx = createContext<Record<string, string>>({});

export function SiteImagesProvider({ value, children }: { value: Record<string, string>; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Returns a function that swaps a built-in image path for its replacement, if one was uploaded. */
export function useImg() {
  const map = useContext(Ctx);
  return useCallback((src: string) => map[src] ?? src, [map]);
}
