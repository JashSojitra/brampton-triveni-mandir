"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * On each page change a screen-sized veil lifts away, so the new page fades in.
 * Only the visible screen is animated. (The old view-transition version snapshotted the
 * whole page as an image: over a gigabyte of memory on long pages, which crashed phones.)
 */
export default function PageFade() {
  const pathname = usePathname();
  const first = useRef(true);
  const [key, setKey] = useState<string | null>(null);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setKey(pathname);
  }, [pathname]);
  if (!key) return null;
  return <div key={key} className="page-veil" aria-hidden />;
}
