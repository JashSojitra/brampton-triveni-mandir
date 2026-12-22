"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { settings } from "@/content/site";
import { wrapCls } from "@/lib/ui";
import { isLite } from "@/lib/lite";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const mantras = ["ॐ नमः शिवाय", "जय श्री राम", "हर हर गंगे", "ॐ गं गणपतये नमः", "जय माता दी", "हरे कृष्ण"];

function ring(n: number, r: number, petal: number, rot = 0) {
  return Array.from({ length: n }).map((_, i) => {
    const a = (i / n) * 360 + rot;
    return (
      <path
        key={i}
        d={`M0,${-r} C${petal * 0.6},${-r - petal * 0.7} ${petal * 0.6},${-r - petal * 1.6} 0,${-r - petal * 2} C${-petal * 0.6},${-r - petal * 1.6} ${-petal * 0.6},${-r - petal * 0.7} 0,${-r}`}
        transform={`rotate(${a})`}
      />
    );
  });
}

export default function Mandala() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const rings = gsap.utils.toArray<SVGGElement>(".m-ring");
      const nums = gsap.utils.toArray<HTMLElement>(".stat-num");
      const set = () => nums.forEach((n) => (n.textContent = Number(n.dataset.to).toLocaleString("en-CA")));
      if (reduced) return set();

      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: "top 65%" } });
      tl.from(rings, { scale: 0, opacity: 0, rotate: -90, transformOrigin: "50% 50%", duration: 1.2, ease: "expo.out", stagger: 0.12 });
      nums.forEach((n) => {
        const o = { v: 0 };
        tl.to(o, { v: Number(n.dataset.to), duration: 2, ease: "power3.out", onUpdate: () => (n.textContent = Math.round(o.v).toLocaleString("en-CA")) }, 0.2);
      });
      if (!isLite()) rings.forEach((r, i) =>
        gsap.to(r, { rotate: i % 2 ? -60 : 60, transformOrigin: "50% 50%", ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } }),
      );

      // mantra band speeds up with scroll velocity
      const track = ref.current!.querySelector<HTMLElement>(".mantra-track")!;
      const loop = gsap.to(track, { xPercent: -50, ease: "none", duration: 40, repeat: -1 });
      ScrollTrigger.create({
        trigger: ref.current,
        onUpdate: (self) => {
          const v = Math.min(5, 1 + Math.abs(self.getVelocity()) / 600);
          gsap.to(loop, { timeScale: v * (self.direction > 0 ? 1 : -1), duration: 0.3, overwrite: true });
          gsap.to(loop, { timeScale: self.direction > 0 ? 1 : -1, duration: 1.2, delay: 0.3, overwrite: false });
        },
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-label="Triveni in numbers" className="relative overflow-hidden bg-sand py-24 md:py-32">
      <div className="overflow-hidden border-y border-terra/20 py-5" aria-hidden>
        <div className="mantra-track flex w-max gap-14 whitespace-nowrap font-deva text-4xl text-terra">
          {[...mantras, ...mantras, ...mantras, ...mantras].map((m, i) => (
            <span key={i} className="flex items-center gap-14">
              {m}
              <span className="inline-block h-2.5 w-2.5 rotate-45 bg-gold" />
            </span>
          ))}
        </div>
      </div>

      <div className={`${wrapCls} relative mt-20 grid items-center gap-16 md:grid-cols-2`}>
        <svg viewBox="-200 -200 400 400" className="mx-auto w-full max-w-[460px]" aria-hidden>
          <g className="m-ring" fill="none" stroke="#e6bc2e" strokeWidth="1.6">{ring(24, 150, 14)}</g>
          <g className="m-ring" fill="rgba(62,148,184,.12)" stroke="#3e94b8" strokeWidth="1.4">{ring(16, 108, 18, 11)}</g>
          <g className="m-ring" fill="rgba(140,164,62,.15)" stroke="#8ca43e" strokeWidth="1.4">{ring(12, 66, 17)}</g>
          <g className="m-ring" fill="#e6bc2e" stroke="#ab725f" strokeWidth="1.2">{ring(8, 26, 10, 22)}</g>
          <g className="m-ring">
            <circle r="20" fill="#fbf7ec" stroke="#ab725f" strokeWidth="1.5" />
            <text textAnchor="middle" dominantBaseline="central" fontSize="22" fill="#8a5443" fontFamily="var(--font-deva)">ॐ</text>
          </g>
        </svg>

        <div>
          <p className="font-display t-2 max-w-[18ch]">One mandir, one very big family.</p>
          <dl className="mt-10 space-y-8">
            {settings.stats.map((s) => (
              <div key={s.label} className="flex items-baseline gap-5 border-b border-ink/12 pb-6">
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-5xl leading-none text-terra-deep">
                  <span className="stat-num" data-to={s.value}>
                    {s.value.toLocaleString("en-CA")}
                  </span>
                  {s.suffix}
                </dd>
                <dd className="text-lg text-ink/75">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
