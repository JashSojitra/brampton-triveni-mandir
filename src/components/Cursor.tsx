"use client";

import { useEffect, useRef } from "react";

/** A small gold dot that trails the pointer and opens into a ring over anything clickable. Fine pointers only. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = dot.current!;
    let x = innerWidth / 2,
      y = innerHeight / 2,
      tx = x,
      ty = y,
      raf = 0;
    const move = (e: PointerEvent) => {
      if (el.style.display !== "block") { el.style.display = "block"; x = e.clientX; y = e.clientY; }
      tx = e.clientX;
      ty = e.clientY;
      const t = e.target as HTMLElement;
      el.classList.toggle("is-link", !!t.closest("a,button,[role=button]"));
    };
    const tick = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      el.style.transform = `translate3d(${x}px,${y}px,0)`;
      raf = requestAnimationFrame(tick);
    };
    addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return <div ref={dot} className="cursor-dot" aria-hidden style={{ display: "none" }} />;
}
