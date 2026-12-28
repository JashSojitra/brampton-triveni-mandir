"use client";

import { useEffect, useRef } from "react";

/**
 * Runs `fn` once for each new form result. Next keeps visited admin pages alive in the background,
 * so a plain effect would fire again (another "Saved" toast and a jump back) when the page is reopened.
 */
export function useOnResult<T>(state: T | null, fn: (s: T) => void) {
  const seen = useRef<T | null>(null);
  useEffect(() => {
    if (!state || seen.current === state) return;
    seen.current = state;
    fn(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
}
