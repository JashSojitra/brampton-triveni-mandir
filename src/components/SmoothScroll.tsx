"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isLite } from "@/lib/lite";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  // every new page starts at the top (smooth scrolling otherwise carried the old position over),
  // unless the link points at a section on the page
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.location.hash) return;
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    const top = () => {
      // stop any leftover wheel momentum first, or it carries the new page back down
      lenis?.stop();
      lenis?.scrollTo(0, { immediate: true, force: true });
      lenis?.start();
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    };
    top();
    // the new page can still be swapping in (and growing) for a moment, so check again
    let moved = false;
    const mark = () => (moved = true);
    window.addEventListener("wheel", mark, { passive: true, once: true });
    window.addEventListener("touchstart", mark, { passive: true, once: true });
    const timers = [50, 200, 500].map((ms) => window.setTimeout(() => !moved && window.scrollY > 0 && top(), ms));
    requestAnimationFrame(() => {
      if (!moved) top();
      ScrollTrigger.refresh();
    });
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("wheel", mark);
      window.removeEventListener("touchstart", mark);
    };
  }, [pathname]);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    // phones scroll natively; smoothing only helps mouse wheels on capable computers
    if (isLite() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -80 } });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
