"use client";

import { useEffect, useRef } from "react";

/** Marks itself data-offscreen while out of view, so CSS can pause anything moving inside it. */
export default function Offscreen({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-offscreen", !e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} data-offscreen>
      {children}
    </div>
  );
}
