"use client";

import { useEffect, useState } from "react";
import { useImg } from "@/components/SiteImages";
import Image from "@/components/ui/SiteImage";
import { AnimatePresence, motion } from "motion/react";

const ASSETS = ["/img/approach/back.webp", "/img/approach/mandir.webp", "/img/approach/fore.webp", "/img/seal-white.png"];

/** A short veil while the opening scene's layers load. Never holds longer than about 2.5 seconds. */
export default function Preloader() {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const resolve = useImg();

  useEffect(() => {
    const finish = () => {
      setDone(true);
      document.documentElement.classList.remove("is-loading");
      (window as unknown as { __trivReady?: boolean }).__trivReady = true;
      window.dispatchEvent(new Event("triveni:ready"));
    };
    // phones, and every page but home, skip the veil: the page shows straight away
    // (CSS hides it before the first paint, see .preloader in globals.css)
    const html = document.documentElement;
    if (html.classList.contains("lite") || html.classList.contains("no-veil") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();

    let loaded = 0;
    let shown = 0;
    const start = performance.now();
    let raf = 0;
    const target = () => (loaded / ASSETS.length) * 100;
    const tick = () => {
      shown += (target() - shown) * 0.12;
      setPct(Math.round(shown));
      const elapsed = performance.now() - start;
      if ((loaded === ASSETS.length && shown > 99 && elapsed > 900) || elapsed > 2500) {
        setPct(100);
        setTimeout(finish, 180);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    ASSETS.forEach((src) => {
      const img = new window.Image();
      img.onload = img.onerror = () => loaded++;
      img.src = resolve(src);
    });
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [resolve]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="preloader fixed inset-0 z-[200] grid place-items-center bg-night text-ivory"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden
        >
          <div className="flex flex-col items-center">
            <motion.div initial={{ rotate: -40, scale: 0.8, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}>
              <Image src="/img/seal-white.png" alt="" width={120} height={120} priority className="h-[120px] w-[120px]" />
            </motion.div>
            <p className="font-deva mt-6 text-2xl text-gold" lang="hi">
              त्रिवेणी
            </p>
            <div className="mt-6 h-px w-56 overflow-hidden bg-ivory/15">
              <div className="h-full bg-gold transition-[width] duration-150" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-3 flex w-56 justify-between text-xs text-ivory/60">
              <span>Lighting the diyas</span>
              <span className="tabular-nums text-ivory">{pct}%</span>
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
