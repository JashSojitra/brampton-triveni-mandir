"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { hotspots } from "@/components/three/hotspots";

const SangamWorld = dynamic(() => import("@/components/three/SangamWorld"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center">
      <p className="font-display animate-pulse text-xl text-gold-soft">The rivers are gathering…</p>
    </div>
  ),
});

export default function WorldClient() {
  const [lite, setLite] = useState(false);
  const [webgl, setWebgl] = useState(true);
  useEffect(() => {
    setLite(window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4);
    try {
      const c = document.createElement("canvas");
      setWebgl(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setWebgl(false);
    }
  }, []);

  return (
    <div className="on-night relative h-[100svh] overflow-hidden bg-night text-ivory">
      <div className="absolute inset-0">
        {webgl ? (
          <SangamWorld lite={lite} />
        ) : (
          <Image src="/img/prayag-sunrise.webp" alt="" fill className="object-cover opacity-50" />
        )}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-night/80 to-transparent" />
      <div className="pointer-events-none absolute left-5 top-24 max-w-sm md:left-8">
        <p className="font-deva text-2xl text-gold" lang="hi">संगम लोक</p>
        <h1 className="font-display t-2 mt-1">The Sangam world</h1>
        <p className="mt-3 text-ivory/75">
          {webgl ? "Drag to look around the mandir. Follow a light to visit that part of Triveni." : "Your browser can't show the 3D world. Choose a place below instead."}
        </p>
      </div>

      {/* every hotspot is also a plain link, for keyboards, screen readers and small screens */}
      <nav aria-label="Places in the Sangam world" className="absolute inset-x-3 bottom-24 md:bottom-8 md:left-8 md:right-auto">
        <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] md:flex-wrap md:overflow-visible">
          {hotspots.map((h) => (
            <li key={h.id} className="shrink-0">
              <Link href={h.href} className="block rounded-full bg-night/75 px-4 py-2 text-sm font-semibold ring-1 ring-ivory/25 backdrop-blur transition-colors hover:bg-gold hover:text-ink">
                {h.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
