"use client";

// New Year's Eve 2026 countdown. Shows only from the start of Dec 31 (Toronto) until 3 am on Jan 1,
// then removes itself, so nothing needs taking down afterwards.

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const MIDNIGHT = Date.UTC(2027, 0, 1, 5, 0, 0); // 12:00 am Jan 1 2027 in Toronto (EST, UTC-5)
const SHOW_FROM = Date.UTC(2026, 11, 31, 5, 0, 0); // 12:00 am Dec 31 in Toronto
const SHOW_UNTIL = MIDNIGHT + 3 * 3600_000; // 3 am Jan 1
const COLORS = ["#e6bc2e", "#f3dc8c", "#3e94b8", "#8ca43e", "#ab725f", "#fbf7ec", "#ff8a3d"];
const KEY = "nye2027-pill-hidden";

const pad = (n: number) => String(n).padStart(2, "0");
function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { h: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60), s: s % 60, total: s };
}
// only people who asked their device for less motion get a still version; phones get a lighter show
const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const light = () => typeof document !== "undefined" && document.documentElement.classList.contains("lite");

/** A soft temple bell, made in the browser, so there is no sound file to load. */
function bell() {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const now = ctx.currentTime;
    [523.25, 1046.5, 1567.98, 2637].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime([0.35, 0.18, 0.1, 0.05][i], now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.5 - i * 0.6);
      o.connect(g).connect(ctx.destination);
      o.start(now);
      o.stop(now + 4);
    });
  } catch {
    /* no sound is fine */
  }
}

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
function Fireworks({ intensity, finale }: { intensity: number; finale: number }) {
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
      ps.push({ x, y: h + 10, vx: (Math.random() - 0.5) * 1.2, vy: -(h / 85 + Math.random() * 4), life: 0, max: 999, c: "#f3dc8c", r: 2.2, drag: 1, grav: 0.09, kind: "rocket", ty: h * (0.12 + Math.random() * 0.38) });
    };
    const burst = (x: number, y: number) => {
      if (ps.length > cap) return;
      const type = Math.random();
      const c = pick(), c2 = pick();
      const scale = Math.min(1.4, Math.max(0.7, w / 900));
      const n = Math.round((lite ? 0.6 : 1) * (type < 0.25 ? 110 : 80));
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
      if (volley.current) { queued += lite ? 18 : 30; volley.current = 0; }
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
  }, []);

  // each new finale number is a fresh midnight volley
  useEffect(() => { volley.current = finale; }, [finale]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}

/** Marigold and rose petals drifting down. `heavy` is the midnight shower. */
function Petals({ heavy }: { heavy: boolean }) {
  if (calm()) return null;
  const n = heavy ? (light() ? 45 : 80) : light() ? 10 : 16;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: n }, (_, i) => {
        const kind = i % 5;
        const sizePx = 12 + ((i * 7) % 5) * 5;
        const bg =
          kind === 0 || kind === 3
            ? "radial-gradient(circle at 40% 35%, #ffd27a, #ff9a1f 55%, #e86a00)" // marigold
            : kind === 1
              ? "radial-gradient(circle at 35% 30%, #ffc2cf, #e84b6a 60%, #a3173b)" // rose
              : kind === 2
                ? "radial-gradient(circle at 40% 35%, #fff4b8, #e6bc2e 60%, #b8860b)" // golden
                : "radial-gradient(circle at 40% 35%, #ffffff, #fbe8ec 60%, #f2b8c6)"; // jasmine pink
        return (
          <span key={i} className="nye-sway absolute top-[-8%] block" style={{ left: `${(i * 53) % 100}%`, animationDelay: `${(i % 9) * 0.7}s`, animationDuration: `${3 + (i % 4)}s` }}>
            <span
              className="nye-petal block"
              style={{
                width: sizePx,
                height: sizePx * (kind === 1 ? 1.25 : 1),
                background: bg,
                borderRadius: kind === 1 ? "60% 0 60% 0" : "50% 50% 50% 8%",
                boxShadow: "inset -2px -3px 4px rgba(0,0,0,0.18)",
                animationDelay: `${((i * 0.37) % 6).toFixed(2)}s`,
                animationDuration: `${(heavy ? 5 : 8) + (i % 6)}s`,
              }}
            />
          </span>
        );
      })}
    </div>
  );
}

/** A row of flickering diyas along the bottom. */
function Diyas() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-[clamp(10px,3.5vw,44px)] text-[clamp(20px,4vw,34px)]">
      {Array.from({ length: 11 }, (_, i) => (
        <span key={i} className={`nye-diya ${i > 6 ? "max-sm:hidden" : ""} inline-block drop-shadow-[0_0_14px_rgba(255,170,60,0.9)]`} style={{ animationDelay: `${(i % 4) * 0.3}s` }}>🪔</span>
      ))}
    </div>
  );
}

function Digit({ v, label }: { v: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="font-display rounded-[1.4rem] bg-ivory/[0.07] px-3 py-2 text-[clamp(3rem,13vw,8.5rem)] font-semibold leading-none tabular-nums text-ivory ring-1 ring-gold/40 shadow-[0_0_60px_rgba(230,188,46,0.18)] md:px-6">
        {v}
      </div>
      <span className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-soft/80">{label}</span>
    </div>
  );
}

export default function NewYearCountdown() {
  const [now, setNow] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [finale, setFinale] = useState(0);
  const rang = useRef(false);
  const autoOpened = useRef(false);

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("nye"); // ?nye=<seconds before midnight> to preview
    const offset = q !== null ? MIDNIGHT - Number(q) * 1000 - Date.now() : 0;
    try { setHidden(sessionStorage.getItem(KEY) === "1"); } catch {}
    const tick = () => setNow(Date.now() + offset);
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, []);

  const left = now === null ? 0 : MIDNIGHT - now;
  const done = now !== null && left <= 0;
  const last10 = now !== null && left > 0 && left <= 10_000;

  // open by itself for the final minute, and stay open for the celebration
  useEffect(() => {
    if (now !== null && left > 0 && left <= 60_000) setOpen(true);
  }, [now, left]);
  // at midnight, and for anyone arriving in the first hours of 2027: open the celebration by itself
  useEffect(() => {
    if (done && !autoOpened.current) {
      autoOpened.current = true;
      let seen = false;
      try { seen = sessionStorage.getItem("nye2027-celebrated") === "1"; sessionStorage.setItem("nye2027-celebrated", "1"); } catch {}
      if (!seen || open) setOpen(true);
    }
  }, [done, open]);
  useEffect(() => {
    if (done && open && !rang.current) { rang.current = true; setFinale((f) => f + 1); bell(); }
  }, [done, open]);

  const close = useCallback(() => setOpen(false), []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", k);
    document.documentElement.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.documentElement.style.overflow = ""; };
  }, [open, close]);

  if (now === null || now < SHOW_FROM || now > SHOW_UNTIL) return null;
  const t = parts(left);
  const intensity = done ? 4.5 : last10 ? 3 : left < 60_000 ? 1.6 : 0.7;

  const share = async () => {
    const data = { title: "Happy New Year from Triveni Mandir", text: "Har Har Mahadev! Happy New Year 2027 from the Triveni family 🪔", url: "https://bramptontrivenimandir.com" };
    try { if (navigator.share) await navigator.share(data); else await navigator.clipboard.writeText(`${data.text} ${data.url}`); } catch {}
  };

  return (
    <>
      {!open && !hidden && (
        <div className="fixed inset-x-0 top-[78px] z-[150] flex justify-center px-3 md:top-[96px]">
          <div className="nye-pill flex items-center gap-1 rounded-full bg-night/95 py-1.5 pl-2 pr-1.5 text-ivory shadow-[0_10px_40px_rgba(12,36,51,0.35)] ring-1 ring-gold/50 backdrop-blur">
            <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-full px-2 py-1 text-sm font-semibold md:text-[15px]">
              <span aria-hidden className="text-lg">{done ? "🎆" : "🪔"}</span>
              {done ? (
                <span>Happy New Year 2027! Har Har Mahadev</span>
              ) : (
                <span>
                  2027 in <span className="font-display tabular-nums text-gold">{pad(t.h)}:{pad(t.m)}:{pad(t.s)}</span>
                </span>
              )}
              <span className="hidden rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-night sm:inline">{done ? "Celebrate" : "Open countdown"}</span>
            </button>
            <button
              aria-label="Hide the New Year countdown"
              onClick={() => { setHidden(true); try { sessionStorage.setItem(KEY, "1"); } catch {} }}
              className="grid h-7 w-7 place-items-center rounded-full text-ivory/60 hover:bg-ivory/10 hover:text-ivory"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {open &&
        createPortal(
          <div role="dialog" aria-modal="true" aria-label="New Year countdown" className="fixed inset-0 z-[300] overflow-hidden bg-[radial-gradient(ellipse_at_50%_110%,#1d4a63_0%,#0c2433_55%,#06141d_100%)] text-ivory">
            <Fireworks intensity={intensity} finale={finale} />
            <Petals heavy={done} />
            <Diyas />
            {done && (
              <>
                <div aria-hidden className="nye-flash pointer-events-none absolute inset-0 bg-[radial-gradient(circle,#fff8e1_0%,rgba(255,248,225,0)_70%)]" />
                <div aria-hidden className="nye-wave pointer-events-none absolute left-1/2 top-1/2 h-[40vmin] w-[40vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border-[6px] border-gold/80" />
              </>
            )}
            {/* three rivers of light along the bottom */}
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 bg-[linear-gradient(90deg,#3e94b8_0_33%,#8ca43e_33%_66%,#e6bc2e_66%)] opacity-90" />

            <button onClick={close} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-ivory/10 text-2xl text-ivory ring-1 ring-ivory/20 hover:bg-ivory/20">
              ×
            </button>

            <div className="relative z-[1] flex h-full flex-col items-center justify-center px-5 pb-12 text-center [text-shadow:0_2px_24px_rgba(6,20,29,0.85)]">
              {!done ? (
                <>
                  <p className="font-deva text-2xl text-gold-soft md:text-3xl">नव वर्ष की शुभकामनाएँ</p>
                  <h2 className="font-display mt-3 text-[clamp(1.8rem,5vw,3.4rem)] leading-tight">Counting down to 2027</h2>
                  <p className="mt-2 text-ivory/70">with the Triveni family, Brampton</p>
                  {last10 ? (
                    <div key={t.s} className="nye-pop font-display mt-8 text-[clamp(8rem,38vw,22rem)] font-semibold leading-none text-gold drop-shadow-[0_0_50px_rgba(230,188,46,0.55)]">
                      {t.s}
                    </div>
                  ) : (
                    <div className="mt-10 flex items-start gap-2 md:gap-5">
                      <Digit v={pad(t.h)} label="hours" />
                      <span className="font-display mt-4 text-5xl text-gold/70 md:text-7xl">:</span>
                      <Digit v={pad(t.m)} label="minutes" />
                      <span className="font-display mt-4 text-5xl text-gold/70 md:text-7xl">:</span>
                      <Digit v={pad(t.s)} label="seconds" />
                    </div>
                  )}
                  <p className="mx-auto mt-10 max-w-md text-ivory/75">
                    Join us at the mandir tonight, or keep this open: at midnight the sky lights up. 🪔
                  </p>
                </>
              ) : (
                <>
                  <p className="nye-rise font-deva text-[clamp(2.4rem,9vw,5.5rem)] leading-tight text-gold drop-shadow-[0_0_40px_rgba(230,188,46,0.5)]">हर हर महादेव</p>
                  <p className="nye-rise font-display mt-1 text-[clamp(1.4rem,4.5vw,2.6rem)] text-gold-soft [animation-delay:0.25s]">Har Har Mahadev!</p>
                  <h2 className="nye-rise font-display mt-6 text-[clamp(3rem,12vw,8rem)] font-semibold leading-[0.95] [animation-delay:0.6s]">
                    Happy New Year
                    <span className="relative mt-1 block h-[1.08em] overflow-hidden">
                      <span className="nye-out absolute inset-x-0 block text-ivory/50">2026</span>
                      <span className="nye-in block text-gold [text-shadow:0_0_40px_rgba(230,188,46,0.65),0_2px_0_#8a5443]">2027</span>
                    </span>
                  </h2>
                  <p className="nye-rise mt-6 text-lg text-ivory/85 md:text-xl [animation-delay:1s]">
                    With love and blessings from the Triveni family 🙏
                  </p>
                  <div className="nye-rise mt-9 flex flex-wrap justify-center gap-3 [animation-delay:1.3s]">
                    <button onClick={() => { setFinale((f) => f + 1); bell(); }} className="btn btn-gold">Light more fireworks 🎆</button>
                    <button onClick={share} className="btn btn-ghost-light">Share the wishes</button>
                  </div>
                </>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
