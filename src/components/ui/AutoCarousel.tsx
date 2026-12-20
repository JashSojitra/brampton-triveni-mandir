"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "@/components/ui/SiteImage";
import { AnimatePresence, motion } from "motion/react";
import type { Photo } from "@/content/site";

/**
 * Photos that rotate on their own with a slow drift, story-style progress bars and swipe.
 * Pauses on hover, on keyboard focus and when scrolled out of view; no autoplay for reduced motion.
 */
export default function AutoCarousel({
  photos,
  interval = 4500,
  className = "",
  frameClassName = "rounded-[1.8rem]",
  label,
  dark = false,
}: {
  photos: Photo[];
  interval?: number;
  className?: string;
  frameClassName?: string;
  label: string;
  dark?: boolean;
}) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [tick, setTick] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);

  const go = useCallback(
    (d: number) => {
      setI((v) => (v + d + photos.length) % photos.length);
      setTick((t) => t + 1);
    },
    [photos.length],
  );

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const running = visible && !paused && !reduced && photos.length > 1;
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(() => go(1), interval);
    return () => clearTimeout(id);
  }, [running, i, tick, interval, go]);

  if (!photos.length) return null;
  const p = photos[i];

  return (
    <div
      ref={ref}
      className={`group relative ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (startX.current === null) return;
        const dx = e.changedTouches[0].clientX - startX.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        startX.current = null;
      }}
    >
      <div className={`relative h-full w-full overflow-hidden bg-night ${frameClassName}`}>
        <AnimatePresence initial={false}>
          {/* the new photo fades in on top while the old one stays put underneath, so the background never flashes through */}
          <motion.div
            key={p.src + i}
            className="absolute inset-0"
            initial={{ opacity: 0, zIndex: 1 }}
            animate={{ opacity: 1, zIndex: 1 }}
            exit={{ opacity: 1, zIndex: 0, transition: { duration: 0.9 } }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
          >
            {/* soft fill behind photos that don't match the frame's shape */}
            <Image src={p.src} alt="" fill sizes="20vw" className="scale-125 object-cover opacity-60 blur-2xl" aria-hidden />
            <motion.div className="absolute inset-0" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: interval / 1000 + 1, ease: "linear" }}>
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </motion.div>
          </motion.div>
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 scrim-down [--scrim-a:0.5]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 scrim-up [--scrim-a:0.75]" />

        {/* story-style progress */}
        <div className="absolute inset-x-4 top-4 flex gap-1.5" aria-hidden>
          {photos.map((_, k) => (
            <span key={k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-ivory/30">
              {k < i && <span className="block h-full w-full bg-ivory" />}
              {k === i && (
                <motion.span
                  key={`${i}-${tick}`}
                  className="block h-full origin-left bg-gold"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: running ? 1 : reduced ? 1 : undefined }}
                  transition={{ duration: interval / 1000, ease: "linear" }}
                />
              )}
            </span>
          ))}
        </div>

        <p className="absolute bottom-4 left-5 right-5 text-sm font-semibold text-ivory/90" aria-live="polite">
          {p.alt}
        </p>
        {/* top right, under the progress bars: the bottom-right corner is where the site's floating buttons sit */}
        <div className="absolute right-3 top-8 flex gap-1.5">
          {[-1, 1].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => go(d)}
              aria-label={d < 0 ? "Previous photo" : "Next photo"}
              className={`grid h-10 w-10 place-items-center rounded-full backdrop-blur transition-all active:scale-90 ${dark ? "bg-night/60 text-ivory hover:bg-gold hover:text-ink" : "bg-ivory/85 text-ink hover:bg-gold"}`}
            >
              <svg viewBox="0 0 24 24" className={`h-4 w-4 ${d < 0 ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
