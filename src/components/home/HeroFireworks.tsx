"use client";

// Gentle fireworks in the sky behind the mandir for the first week of 2027, then gone by themselves.

import { useEffect, useState } from "react";
import Fireworks from "@/components/Fireworks";
import { HERO_FIREWORKS_UNTIL, MIDNIGHT, previewOffset } from "@/lib/newYear";

export default function HeroFireworks() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const offset = previewOffset();
    const check = () => {
      const now = Date.now() + offset;
      setOn(now >= MIDNIGHT && now < HERO_FIREWORKS_UNTIL);
    };
    check();
    const id = setInterval(check, 15_000);
    return () => clearInterval(id);
  }, []);
  if (!on) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {/* a dusky sky for the week, so the fireworks show against it */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,20,29,.85)_0%,rgba(8,26,38,.6)_25%,rgba(12,36,51,.2)_45%,rgba(12,36,51,0)_55%)]" />
      <Fireworks intensity={0.7} density={0.65} skyTop={0.06} skyBottom={0.32} />
    </div>
  );
}
