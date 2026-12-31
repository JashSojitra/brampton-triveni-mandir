"use client";

// Fireworks on a canvas, in the site's colours. Used by the New Year countdown and, for the first
// week of 2027, behind the mandir in the home page hero.

import { useEffect, useRef } from "react";

const COLORS = ["#e6bc2e", "#f3dc8c", "#3e94b8", "#8ca43e", "#ab725f", "#fbf7ec", "#ff8a3d"];
const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const light = () => typeof document !== "undefined" && document.documentElement.classList.contains("lite");

type P = {
  x: number; y: number; vx: number; vy: number; life: number; max: number; c: string; r: number;
  drag: number; grav: number; kind: "rocket" | "spark" | "willow" | "glitter" | "crackle"; ty?: number; split?: boolean;
};

/** Glowing dots drawn once per colour, then stamped, so hundreds of sparks stay cheap. */
function sprites() {
  const out: Record<string, HTMLCanvasElement> = {};
  for (const c of COLORS) {
    const s = document.createElement("canvas");
    s.width = s.height = 32;
    const g = s.getContext("2d")!;
    const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grd.addColorStop(0, "#ffffff");
    grd.addColorStop(0.18, c);
    grd.addColorStop(0.5, c + "66");
    grd.addColorStop(1, c + "00");
    g.fillStyle = grd;
    g.fillRect(0, 0, 32, 32);
    out[c] = s;
  }
  return out;
}

/** The fireworks show. `intensity` sets how many rockets go up; `finale` starts the big midnight volley. */
export default function Fireworks({ intensity, finale = 0, density = 1, skyTop = 0.12, skyBottom = 0.5 }: { intensity: number; finale?: number; density?: number; skyTop?: number; skyBottom?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const level = useRef(intensity);
  const volley = useRef(finale);
  useEffect(() => { level.current = intensity; }, [intensity]);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || calm()) return;
    const ctx = cv.getContext("2d")!;
    const dots = sprites();
    const lite = light();
    let w = 0, h = 0, raf = 0, last = performance.now(), acc = 0, queued = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2);
    const ps: P[] = [];
    const cap = lite ? 1400 : 3200;
    const size = () => {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    window.addEventListener("resize", size);
    const pick = () => COLORS[(Math.random() * COLORS.length) | 0];
    const launch = (x = w * (0.1 + Math.random() * 0.8)) => {
      ps.push({ x, y: h + 10, vx: (Math.random() - 0.5) * 1.2, vy: -(h / 85 + Math.random() * 4), life: 0, max: 999, c: "#f3dc8c", r: 2.2, drag: 1, grav: 0.09, kind: "rocket", ty: h * (skyTop + Math.random() * (skyBottom - skyTop)) });
    };
    const burst = (x: number, y: number) => {
      if (ps.length > cap) return;
      const type = Math.random();
      const c = pick(), c2 = pick();
      const scale = Math.min(1.4, Math.max(0.7, w / 900));
      const n = Math.round(density * (lite ? 0.6 : 1) * (type < 0.25 ? 110 : 80));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.05;
        if (type < 0.22) {
          // golden willow: slow, long, drooping
          const sp = (1 + Math.random() * 3.2) * scale;
          ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 110 + Math.random() * 60, c: i % 4 ? "#e6bc2e" : "#f3dc8c", r: 1.6, drag: 0.975, grav: 0.035, kind: "willow" });
        } else if (type < 0.42) {
          // ring
          const sp = 4.2 * scale;
          ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.75, life: 0, max: 70 + Math.random() * 15, c: i % 2 ? c : c2, r: 1.8, drag: 0.97, grav: 0.03, kind: "spark" });
        } else if (type < 0.6) {
          // glitter that twinkles as it falls
          const sp = (1.5 + Math.random() * 4) * scale;
          ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 80 + Math.random() * 50, c: "#fbf7ec", r: 1.3, drag: 0.965, grav: 0.045, kind: "glitter" });
        } else if (type < 0.75) {
          // crackle: sparks that split again
          const sp = (2 + Math.random() * 3) * scale;
          ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 38 + Math.random() * 20, c, r: 1.8, drag: 0.97, grav: 0.04, kind: "crackle", split: i % 3 === 0 });
        } else {
          // peony, two colours
          const sp = (1.5 + Math.random() * 4.8) * scale;
          ps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 60 + Math.random() * 40, c: i % 3 ? c : c2, r: 1.9, drag: 0.982, grav: 0.05, kind: "spark" });
        }
      }
    };
    const tick = (t: number) => {
      const dt = Math.min(3, (t - last) / 16.7);
      last = t;
      if (volley.current) { queued += Math.round((lite ? 10 : 16) * density); volley.current = 0; }
      acc += dt * level.current;
      while (acc > 40) { acc -= 40; launch(); }
      if (queued > 0 && Math.random() < 0.45 * dt) { queued--; launch(); if (Math.random() < 0.4) launch(); }
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.kind === "rocket") {
          p.vy += p.grav * dt;
          if (Math.random() < 0.6) ps.push({ x: p.x, y: p.y + 4, vx: (Math.random() - 0.5) * 0.5, vy: 1, life: 0, max: 16, c: "#ff8a3d", r: 1.1, drag: 0.9, grav: 0.02, kind: "spark" });
          if (p.y <= (p.ty ?? 0) || p.vy >= -1) { burst(p.x, p.y); ps.splice(i, 1); continue; }
        } else {
          p.vx *= Math.pow(p.drag, dt); p.vy = p.vy * Math.pow(p.drag, dt) + p.grav * dt; p.life += dt;
          if (p.life > p.max) {
            if (p.kind === "crackle" && p.split && ps.length < cap) {
              for (let k = 0; k < 6; k++) { const a = Math.random() * Math.PI * 2; ps.push({ x: p.x, y: p.y, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.6, life: 0, max: 18 + Math.random() * 10, c: "#fbf7ec", r: 1.1, drag: 0.94, grav: 0.03, kind: "spark" }); }
            }
            ps.splice(i, 1); continue;
          }
        }
        let alpha = p.kind === "rocket" ? 1 : Math.max(0, 1 - p.life / p.max);
        if (p.kind === "glitter") alpha *= Math.random() < 0.5 ? 1 : 0.15;
        if (p.kind === "willow") alpha = Math.min(1, alpha * 1.4);
        ctx.globalAlpha = alpha;
        const d = p.r * 7;
        ctx.drawImage(dots[p.c] ?? dots["#f3dc8c"], p.x - d / 2, p.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
    // the show is set up once; intensity and finale are read through refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // each new finale number is a fresh midnight volley
  useEffect(() => { volley.current = finale; }, [finale]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
