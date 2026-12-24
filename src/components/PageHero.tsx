"use client";

import { useRef } from "react";
import Image from "@/components/ui/SiteImage";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Deva from "./ui/Deva";
import { isLite } from "@/lib/lite";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Opening band for every inner page: photo, glossed Hindi label, a heavy title and the next action. */
export default function PageHero({
  deva,
  title,
  lede,
  image,
  imageAlt = "",
  children,
}: {
  deva: string;
  title: string;
  lede: string;
  image: string;
  imageAlt?: string;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = gsap.utils.selector(ref);
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .fromTo(q(".ph-img"), { scale: 1.18 }, { scale: 1, duration: 2.2 }, 0)
        .fromTo(q(".ph-word > span"), { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: 0.06 }, 0.1)
        // slide only: fading from 0 would hold back the first paint of the intro text on phones
        .fromTo(q(".ph-in"), { y: 20 }, { y: 0, duration: 1, stagger: 0.08 }, 0.35)
        .fromTo(q(".ph-river"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut", stagger: 0.12 }, 0.2);
      if (!isLite()) gsap.to(q(".ph-img"), { yPercent: 12, ease: "none", scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true } });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="on-night grain relative flex min-h-[78svh] items-end overflow-hidden bg-night pb-14 pt-32 text-ivory md:min-h-[72svh] md:pb-20">
      <div className="ph-img absolute inset-0">
        <Image src={image} alt={imageAlt} fill priority sizes="100vw" className="object-cover" />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,24,36,.7)_0%,rgba(12,36,51,.35)_40%,rgba(7,24,36,.92)_100%)]" />
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full" viewBox="0 0 1440 112" preserveAspectRatio="none" aria-hidden>
        {[
          ["#3e94b8", "M0,70 C320,20 560,110 860,60 S1260,30 1440,64"],
          ["#8ca43e", "M0,84 C300,50 620,100 900,78 S1240,50 1440,82"],
          ["#e6bc2e", "M0,96 C360,70 640,90 940,96 S1300,80 1440,98"],
        ].map(([c, d]) => (
          <path key={c} className="ph-river" d={d} fill="none" stroke={c} strokeWidth="2.5" pathLength={1} strokeDasharray="1" />
        ))}
      </svg>

      <div className="relative mx-auto w-full max-w-[88rem] px-5 md:px-8">
        <nav aria-label="Breadcrumb" className="ph-in mb-6 text-sm text-ivory/70">
          <Link href="/" className="hover:text-gold">
            Home
          </Link>
          <span className="mx-2" aria-hidden>
            /
          </span>
          <span aria-current="page" className="text-ivory">
            {title}
          </span>
        </nav>
        <p className="ph-in">
          <Deva hi={deva} light size="lg" />
        </p>
        <h1 className="font-display t-hero mt-3 max-w-[14ch]" aria-label={title}>
          {title.split(" ").map((w, i) => (
            <span key={i} aria-hidden className="ph-word inline-block overflow-hidden pb-[0.06em] align-bottom">
              <span className="inline-block">{w}&nbsp;</span>
            </span>
          ))}
        </h1>
        <p className="ph-in t-lede mt-6 max-w-[36rem] text-ivory/85">{lede}</p>
        {children && <div className="ph-in mt-8 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}
