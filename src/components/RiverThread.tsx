"use client";

import { useRef, useState, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { smoothPath, RIVER_COLORS, type Pt } from "@/lib/paths";
import { isLite } from "@/lib/lite";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Three river lines that run down the page beside the content.
 * They drift apart between sections and braid together beside every element marked data-sangam.
 * Drawn as you scroll.
 */
export default function RiverThread({ children }: { children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [d, setD] = useState<{ w: number; h: number; paths: string[]; knots: Pt[] } | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const build = () => {
      const h = el.scrollHeight;
      const w = window.innerWidth;
      const gutter = w < 768 ? 14 : w < 1280 ? 30 : 44;
      const spread = w < 768 ? 7 : 16;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const knots: Pt[] = [...el.querySelectorAll<HTMLElement>("[data-sangam]")].map((n) => {
        const r = n.getBoundingClientRect();
        return [gutter, r.top + window.scrollY - top + Math.min(r.height / 2, 36)];
      });
      const stops = [0, ...knots.map((k) => k[1]), h];
      const offsets = [-1, 0, 1];
      const paths = offsets.map((o, idx) => {
        const pts: Pt[] = [];
        for (let s = 0; s < stops.length - 1; s++) {
          const y0 = stops[s];
          const y1 = stops[s + 1];
          const n = Math.max(3, Math.round((y1 - y0) / 260));
          for (let i = 0; i < n; i++) {
            const t = i / n;
            const y = y0 + (y1 - y0) * t;
            // zero at each knot, apart in between, with a slow meander
            const open = Math.sin(t * Math.PI);
            const meander = Math.sin(y / 180 + idx * 2.1) * spread * 0.6;
            pts.push([gutter + (o * spread + meander) * open, y]);
          }
        }
        pts.push([gutter, h]);
        return smoothPath(pts);
      });
      setD({ w: gutter * 2 + spread * 2, h, paths, knots });
    };
    build();
    const ro = new ResizeObserver(() => build());
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useGSAP(
    () => {
      if (!d || !wrap.current) return;
      // on phones the lines are simply drawn: no scroll-scrubbed repaint of a page-tall graphic
      const reduced = isLite() || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const paths = wrap.current.querySelectorAll<SVGPathElement>(".thread");
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: reduced ? 0 : len });
        if (!reduced)
          gsap.to(p, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: { trigger: wrap.current, start: "top 70%", end: "bottom bottom", scrub: 0.8 },
          });
      });
      if (!reduced)
        wrap.current.querySelectorAll(".knot").forEach((k) =>
          gsap.fromTo(k, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, ease: "back.out(3)", duration: 0.6, scrollTrigger: { trigger: k, start: "top 72%", toggleActions: "play none none reverse" } }),
        );
    },
    { scope: wrap, dependencies: [d], revertOnUpdate: true },
  );

  return (
    <div ref={wrap} className="relative">
      {d && (
        <svg className="pointer-events-none absolute left-0 top-0 z-10" width={d.w} height={d.h} viewBox={`0 0 ${d.w} ${d.h}`} aria-hidden>
          {[RIVER_COLORS.ganga, RIVER_COLORS.yamuna, RIVER_COLORS.saraswati].map((c, i) => (
            <path key={i} className="thread" d={d.paths[i]} fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" opacity={0.85} />
          ))}
          {d.knots.map((k, i) => (
            <g key={i} className="knot" style={{ transformOrigin: `${k[0]}px ${k[1]}px`, transformBox: "view-box" }}>
              <circle cx={k[0]} cy={k[1]} r="9" fill="#fbf7ec" stroke="#e6bc2e" strokeWidth="2" />
              <circle cx={k[0]} cy={k[1]} r="3.5" fill="#ab725f" />
            </g>
          ))}
        </svg>
      )}
      {children}
    </div>
  );
}
