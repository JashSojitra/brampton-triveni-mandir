"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import Panels from "@/components/world/Panels";
import { stations } from "@/components/world/data";
import { worldStore } from "@/components/world/store";

const World = dynamic(() => import("@/components/world/World"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center bg-gradient-to-b from-[#9fd0e6] to-[#f6d38a]">
      <div className="text-center">
        <Image src="/img/seal-colour.png" alt="" width={84} height={84} className="mx-auto h-20 w-20 animate-[spin_6s_linear_infinite]" />
        <p className="font-display mt-4 text-xl font-extrabold text-ink">Building the Triveni world…</p>
      </div>
    </div>
  ),
});

export default function WorldClient() {
  const [lite, setLite] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    setLite(window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4);
    try {
      const c = document.createElement("canvas");
      setWebgl(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setWebgl(false);
    }
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    return () => {
      lenis?.start();
      worldStore.set({ open: null, target: null, near: null });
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
              ["Our story", "/our-story"],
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
    <div className="relative h-[100svh] overflow-hidden bg-[#9fd0e6] text-ink">
      <div className="absolute inset-0">
        <World lite={lite} />
      </div>
      {started && <Panels />}

      {/* title card before playing */}
      {!started && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-40 grid place-items-center bg-gradient-to-b from-night/70 via-night/40 to-night/75 px-5">
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 22 }} className="on-night max-w-xl text-center text-ivory">
            <p className="font-deva text-2xl text-gold" lang="hi">
              संगम लोक <span className="font-sans text-sm font-semibold italic text-ivory/60">the Sangam world</span>
            </p>
            <h1 className="font-display t-hero mt-2">Walk the Triveni world</h1>
            <p className="t-lede mx-auto mt-5 max-w-md text-ivory/85">
              Explore the mandir in Brampton, cross the sangam, and visit Badrinaath Ashram and the 50 ft Shiva murti in Guyana.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => setStarted(true)} className="btn btn-gold text-lg">
                Start exploring
              </button>
              <Link href="/" className="btn btn-ghost-light">
                Back to the site
              </Link>
            </div>
            <ul className="mx-auto mt-8 flex max-w-lg flex-wrap justify-center gap-2 text-xs">
              {stations.map((s) => (
                <li key={s.id} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-ivory/15">
                  <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                  {s.label}
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
