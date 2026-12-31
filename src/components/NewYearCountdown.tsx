"use client";

// New Year's Eve 2026 countdown. Shows only from the start of Dec 31 (Toronto) until 3 am on Jan 1,
// then removes itself, so nothing needs taking down afterwards.

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Fireworks from "@/components/Fireworks";
import { MIDNIGHT, previewOffset } from "@/lib/newYear";

const SHOW_FROM = Date.UTC(2026, 11, 31, 5, 0, 0); // 12:00 am Dec 31 in Toronto
const SHOW_UNTIL = MIDNIGHT + 3 * 3600_000; // 3 am Jan 1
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
      <div className="font-display rounded-[1.4rem] bg-ivory/[0.07] px-3 py-2 text-[clamp(2.4rem,min(9vw,13vh),7.5rem)] font-semibold leading-none tabular-nums text-ivory ring-1 ring-gold/40 backdrop-blur-sm shadow-[0_0_50px_rgba(230,188,46,0.16)] md:px-5">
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
  const [wish, setWish] = useState(false);
  const rang = useRef(false);
  const autoOpened = useRef(false);

  useEffect(() => {
    const offset = previewOffset();
    try { setHidden(sessionStorage.getItem(KEY) === "1"); } catch {}
    // links from the banners (?countdown) open the full-screen countdown straight away
    const q = new URLSearchParams(location.search);
    if (q.has("countdown")) setOpen(true);
    // shared wish links (/new-year redirects to ?wish) open straight onto the celebration
    if (q.has("wish")) { setWish(true); setOpen(true); }
    const tick = () => setNow(Date.now() + offset);
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, []);

  const left = now === null ? 0 : MIDNIGHT - now;
  const done = now !== null && (left <= 0 || wish);
  const last10 = !wish && now !== null && left > 0 && left <= 10_000;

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

  if (now === null || (!wish && (now < SHOW_FROM || now > SHOW_UNTIL))) return null;
  const t = parts(left);
  const portrait = window.innerHeight > window.innerWidth;
  // the last ten seconds count 10 to 1, then go straight to the celebration (no 0)
  const finalSec = Math.ceil(left / 1000);
  

  const share = async () => {
    const data = { title: "Happy New Year from Triveni Mandir", text: "Har Har Mahadev! Happy New Year 2027 from the Triveni family 🪔", url: "https://bramptontrivenimandir.com/new-year" };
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
          <div role="dialog" aria-modal="true" aria-label="New Year countdown" className="fixed inset-0 z-[300] overflow-hidden bg-[#06141d] text-ivory">
            {/* the hero scene at night, smaller and lower so the sky is big: sky photo, fireworks across the whole sky, then the mandir and trees */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,#123448_0%,#0a1f2d_45%,#050f16_100%)]" />
            <div className="absolute bottom-0 left-1/2 aspect-[1672/941] w-[min(92vw,150svh)] -translate-x-1/2 max-md:portrait:w-[185vw] [mask-image:linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent),linear-gradient(180deg,transparent,#000_28%)] [mask-composite:intersect] max-md:portrait:[mask-image:linear-gradient(180deg,transparent,#000_30%)]">
              <Image src="/img/approach/back.webp" alt="" fill sizes="100vw" className="object-cover brightness-[0.42] saturate-[0.8] hue-rotate-[-8deg]" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,#06141d_0%,rgba(8,26,38,.9)_25%,rgba(12,36,51,.5)_50%,rgba(12,36,51,.2)_72%)]" />
            </div>
            {done && <Fireworks intensity={1.4} finale={finale} density={0.9} skyTop={portrait ? 0.34 : 0.06} skyBottom={portrait ? 0.58 : 0.5} />}
            <div className="absolute bottom-0 left-1/2 aspect-[1672/941] w-[min(92vw,150svh)] -translate-x-1/2 max-md:portrait:w-[185vw] [mask-image:linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent),linear-gradient(180deg,transparent,#000_28%)] [mask-composite:intersect] max-md:portrait:[mask-image:linear-gradient(180deg,transparent,#000_30%)]">
              <div className="absolute left-[31.82%] top-[31.88%] h-[47.61%] w-[40.19%]">
                <Image src="/img/approach/mandir.webp" alt="Brampton Triveni Mandir" fill sizes="45vw" className="object-contain brightness-[0.85] drop-shadow-[0_0_40px_rgba(243,220,140,0.25)]" />
              </div>
              <div className="absolute left-0 top-[81.83%] h-[18.17%] w-full">
                <Image src="/img/approach/fore.webp" alt="" fill sizes="100vw" className="object-cover brightness-[0.5]" />
              </div>
            </div>
            {done && <Petals heavy={false} />}
            {last10 && (
              <div className="pointer-events-none absolute inset-0 z-[2] grid place-items-center bg-[radial-gradient(circle,rgba(6,20,29,0.85)_0%,rgba(6,20,29,0.55)_35%,rgba(6,20,29,0)_70%)]">
                <div key={finalSec} className="nye-pop font-display font-semibold leading-none text-gold text-[clamp(11rem,min(40vw,60vh),40rem)] [text-shadow:0_0_80px_rgba(230,188,46,0.7),0_0_200px_rgba(230,188,46,0.35),0_6px_0_#8a5443]">
                  {finalSec}
                </div>
              </div>
            )}
            <Diyas />
            {done && (
              <div className="nye-rise absolute inset-x-0 bottom-[max(64px,9svh)] z-[2] flex justify-center gap-2 px-4 sm:gap-3 [animation-delay:1.2s]">
                <button onClick={() => { setFinale((f) => f + 1); bell(); }} className="btn btn-gold shadow-[0_8px_30px_rgba(6,20,29,0.5)] max-sm:!px-4 max-sm:!py-2.5 max-sm:text-sm">More fireworks 🎆</button>
                <button onClick={share} className="btn btn-ghost-light bg-night/60 backdrop-blur max-sm:!px-4 max-sm:!py-2.5 max-sm:text-sm">Share the wishes</button>
              </div>
            )}
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 bg-[linear-gradient(90deg,#3e94b8_0_33%,#8ca43e_33%_66%,#e6bc2e_66%)] opacity-90" />

            <button onClick={close} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-ivory/10 text-2xl text-ivory ring-1 ring-ivory/20 hover:bg-ivory/20">
              ×
            </button>

            {/* the words sit in the sky, above the shikharas */}
            <div className="relative z-[1] flex flex-col items-center px-5 pt-[max(56px,6svh)] text-center [text-shadow:0_2px_18px_rgba(6,20,29,0.9)] md:pt-[5svh]">
              {!done ? (
                <>
                  <p className="font-deva text-[clamp(1.2rem,min(2.6vw,4.2vh),2.6rem)] text-gold-soft">नव वर्ष की शुभकामनाएँ</p>
                  <h2 className="font-display mt-1 text-[clamp(1.7rem,min(5vw,7.5vh),4.6rem)] leading-tight">Counting down to 2027</h2>
                  {!last10 && (
                    <div className="mt-6 flex items-start gap-2 md:gap-4">
                      <Digit v={pad(t.h)} label="hours" />
                      <span className="font-display mt-3 text-4xl text-gold/70 md:text-6xl">:</span>
                      <Digit v={pad(t.m)} label="minutes" />
                      <span className="font-display mt-3 text-4xl text-gold/70 md:text-6xl">:</span>
                      <Digit v={pad(t.s)} label="seconds" />
                    </div>
                  )}
                  <p className="mt-5 text-sm text-ivory/75 md:text-base">with the Triveni family</p>
                </>
              ) : (
                <>
                  <p className="nye-rise font-deva text-[clamp(2.2rem,min(6.5vw,10vh),7rem)] leading-tight text-gold [text-shadow:0_0_40px_rgba(230,188,46,0.45),0_2px_18px_rgba(6,20,29,0.9)]">हर हर महादेव</p>
                  <h2 className="nye-rise font-display mt-1 text-[clamp(2.6rem,min(8vw,12.5vh),9rem)] font-semibold leading-[0.95] [animation-delay:0.4s]">
                    Happy New Year
                    <span className="relative mt-1 block h-[1.08em] overflow-hidden">
                      <span className="nye-out absolute inset-x-0 block text-ivory/50">2026</span>
                      <span className="nye-in block text-gold [text-shadow:0_0_36px_rgba(230,188,46,0.6),0_2px_0_#8a5443]">2027</span>
                    </span>
                  </h2>
                  <p className="nye-rise mt-4 text-[clamp(1rem,min(2vw,3.2vh),2rem)] text-ivory/90 [animation-delay:0.9s]">With love and blessings from the Triveni family 🙏</p>
                </>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
