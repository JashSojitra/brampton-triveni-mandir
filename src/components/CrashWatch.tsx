"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const KEY = "triv-trail";
type Trail = { path: string; y: number; h: number; section: string; t: number; ended: boolean; started: number; mem?: number; trail: string[] };

/**
 * If a tab dies (iOS kills it when it runs out of memory), there's no chance to report it.
 * So we keep a tiny breadcrumb as you browse, and on the next visit, if the last one never
 * finished cleanly, we send it to the server log. Tells us exactly where phones fall over.
 */
export default function CrashWatch() {
  const pathname = usePathname();

  useEffect(() => {
    (window as unknown as { __boot?: (s: string) => void }).__boot?.("hydrated");
    (window as unknown as { __live?: (s: string) => void }).__live?.("hydrated");
    try {
      const prev = JSON.parse(localStorage.getItem(KEY) ?? "null") as Trail | null;
      if (prev && !prev.ended && Date.now() - prev.t < 30 * 60_000) {
        const nav = navigator as Navigator & { deviceMemory?: number };
        navigator.sendBeacon?.(
          "/api/crash-log",
          JSON.stringify({ ...prev, screen: `${screen.width}x${screen.height}@${devicePixelRatio}`, cores: nav.hardwareConcurrency, ram: nav.deviceMemory, lite: document.documentElement.classList.contains("lite") }),
        );
      }
    } catch {}
  }, []);

  useEffect(() => {
    let trail: Trail;
    try {
      const prev = JSON.parse(localStorage.getItem(KEY) ?? "null") as Trail | null;
      const keep = prev && !prev.ended ? prev.trail : [];
      trail = { path: pathname, y: 0, h: 0, section: "", t: Date.now(), ended: false, started: Date.now(), trail: [...keep, pathname].slice(-8) };
    } catch {
      return;
    }
    const save = () => {
      try {
        trail.y = Math.round(scrollY);
        trail.h = document.documentElement.scrollHeight;
        trail.t = Date.now();
        const mid = innerHeight / 2;
        const s = [...document.querySelectorAll("main section")].find((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= mid && r.bottom >= mid;
        });
        trail.section = s ? s.getAttribute("aria-labelledby") || s.getAttribute("aria-label") || s.className.split(" ").slice(0, 3).join(" ") : "";
        localStorage.setItem(KEY, JSON.stringify(trail));
      } catch {}
    };
    const end = () => {
      trail.ended = true;
      save();
    };
    const back = () => {
      if (document.visibilityState === "visible") {
        trail.ended = false;
        save();
      } else end();
    };
    save();
    const id = setInterval(save, 1000);
    addEventListener("pagehide", end);
    document.addEventListener("visibilitychange", back);
    return () => {
      clearInterval(id);
      removeEventListener("pagehide", end);
      document.removeEventListener("visibilitychange", back);
    };
  }, [pathname]);

  return null;
}
