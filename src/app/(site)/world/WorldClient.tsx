"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "@/components/ui/SiteImage";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useProgress } from "@react-three/drei";
import Panels from "@/components/world/Panels";
import type { Quality } from "@/components/world/World";
import { useWorld, worldStore } from "@/components/world/store";

const World = dynamic(() => import("@/components/world/World"), { ssr: false });
const Globe = dynamic(() => import("@/components/world/Globe"), { ssr: false });

export default function WorldClient() {
  const [quality, setQuality] = useState<Quality | null>(null);
  const [adaptive, setAdaptive] = useState(true);
  const [webgl, setWebgl] = useState(true);
  const phase = useWorld((st) => st.phase);
  const { active, progress } = useProgress();
  const warm = useWorld((st) => st.warm);
  const [loaded, setLoaded] = useState(false);
  // ready once models and pictures have loaded and every shader is compiled
  useEffect(() => {
    if (!active && progress >= 100) setLoaded(true);
  }, [active, progress]);
  const ready = loaded && warm;
  // /world?enter skips the title screen and drops straight in once ready (for direct links)
  useEffect(() => {
    if (ready && new URLSearchParams(location.search).has("enter")) worldStore.set({ phase: "play" });
  }, [ready]);
  const enter = () => worldStore.set({ phase: "dive" });
  const arrived = useCallback(() => worldStore.set({ phase: "play" }), []);

  useEffect(() => {
    // ?quality=low|medium|high forces a level; otherwise phones get medium, very weak devices low
    const forced = new URLSearchParams(location.search).get("quality") as Quality | null;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    const weak = mem <= 2 || (navigator.hardwareConcurrency ?? 8) <= 2;
    const phone = matchMedia("(pointer: coarse)").matches && window.innerWidth < 900;
    setAdaptive(!forced);
    setQuality(forced && ["low", "medium", "high"].includes(forced) ? forced : weak ? "low" : phone ? "medium" : "high");
    try {
      const c = document.createElement("canvas");
      setWebgl(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setWebgl(false);
    }
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    document.documentElement.classList.add("world-mode");
    window.scrollTo(0, 0);
    return () => {
      lenis?.start();
      document.documentElement.classList.remove("world-mode");
      worldStore.set({ open: null, target: null, near: null, phase: "intro", warm: false });
    };
  }, []);

  if (!webgl)
    return (
      <div className="on-night grid min-h-[100svh] place-items-center bg-night px-6 pt-24 text-center text-ivory">
        <div className="max-w-md">
          <h1 className="font-display t-2">The Triveni world needs 3D graphics</h1>
          <p className="mt-3 text-ivory/70">Your browser can&apos;t show it. You can still visit every place directly:</p>
          <ul className="mt-6 flex flex-wrap justify-center gap-2">
            {[
              ["Visit", "/visit"],
              ["Events", "/events"],
              ["Our Story", "/our-story"],
            ].map(([l, h]) => (
              <li key={h}>
                <Link href={h} className="btn btn-gold">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );

  return (
    <div className="fixed inset-0 z-[70] overflow-hidden bg-night text-ink">
      <div className="absolute inset-0">
        {quality && <World quality={quality} adaptive={adaptive} paused={phase === "intro"} />}
      </div>
      {phase === "play" && <Panels />}

      {/* title screen: the story on the left, the three sangams on a spinning globe on the right */}
      <AnimatePresence>
        {phase !== "play" && (
          <motion.div key="intro" exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: "easeOut" }} className="on-night absolute inset-0 z-40 bg-[radial-gradient(ellipse_at_70%_45%,#16405a_0%,#0c2433_55%,#071822_100%)] text-ivory">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(1px_1px_at_12%_20%,#fff8_50%,transparent_51%),radial-gradient(1px_1px_at_32%_70%,#fff6_50%,transparent_51%),radial-gradient(1.5px_1.5px_at_58%_12%,#fff7_50%,transparent_51%),radial-gradient(1px_1px_at_84%_82%,#fff6_50%,transparent_51%),radial-gradient(1px_1px_at_92%_30%,#fff5_50%,transparent_51%),radial-gradient(1.5px_1.5px_at_46%_88%,#fff5_50%,transparent_51%)]" />
            <div className="absolute inset-0">
              <Globe diving={phase === "dive"} onDived={arrived} />
            </div>
            <motion.div
              animate={phase === "dive" ? { opacity: 0, x: -60 } : { opacity: 1, x: 0 }}
              initial={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none relative z-10 flex h-full flex-col justify-end px-6 pb-10 sm:px-10 md:w-1/2 md:justify-center md:pb-0 md:pl-[max(2.5rem,6vw)]"
            >
              <div className="pointer-events-auto max-w-xl">
                <Image src="/img/seal-white.png" alt="" width={64} height={64} className="h-12 w-12 md:h-14 md:w-14" />
                <p className="font-deva mt-4 text-2xl text-gold" lang="hi">
                  संगम लोक <span className="font-sans text-sm font-semibold italic text-ivory/60">the Sangam world</span>
                </p>
                <h1 className="font-display mt-2 text-[clamp(2.2rem,6.2vw,5.6rem)] font-black leading-[0.92] tracking-[-0.03em]">Walk the Triveni world</h1>
                <p className="t-lede mt-5 max-w-md text-ivory/80">
                  Triveni&apos;s story flows from Prayag to Guyana to Brampton. Carry a diya through the mandir grounds, cross the sangam, and visit Badrinaath Ashram and the 50 ft Shiva murti.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button type="button" onClick={enter} disabled={!ready || phase === "dive"} className="btn btn-gold min-w-[13rem] justify-center text-lg disabled:cursor-wait disabled:opacity-80">
                    {ready ? "Start exploring" : loaded ? "Preparing the world…" : `Loading the world ${Math.round(progress)}%`}
                  </button>
                  <Link href="/" className="btn btn-ghost-light">
                    Back to the site
                  </Link>
                </div>
                <p className="mt-6 text-sm text-ivory/55">Tap or click the ground to walk. On a keyboard, use WASD or the arrow keys.</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
