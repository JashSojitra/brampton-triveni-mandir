"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);


/** Section heading that marks a river confluence. Words rise out of a mask as it scrolls into view. */
export default function SectionHead({
  deva,
  title,
  lede,
  light = false,
  id,
  children,
}: {
  deva?: string;
  title: string;
  lede?: string;
  light?: boolean;
  id?: string;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(ref.current!.querySelectorAll(".w > span"), {
        yPercent: 110,
        rotate: 4,
        duration: 1,
        ease: "power4.out",
        stagger: 0.06,
        scrollTrigger: { trigger: ref.current, start: "top 80%" },
      });
      gsap.from(ref.current!.querySelectorAll(".fade"), {
        opacity: 0,
        y: 16,
        duration: 0.9,
        stagger: 0.1,
        delay: 0.25,
        scrollTrigger: { trigger: ref.current, start: "top 80%" },
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} data-sangam id={id} className="scroll-mt-24">
      {deva && (
        <p className={`fade font-deva text-xl md:text-2xl ${light ? "text-gold" : "text-terra"}`} lang="hi">
          {deva}
        </p>
      )}
      <h2 className={`font-display t-1 mt-2 max-w-[16ch] ${light ? "text-ivory" : "text-ink"}`} aria-label={title}>
        {title.split(" ").map((word, i) => (
          <span key={i} aria-hidden className="w inline-block overflow-hidden pb-[0.08em] align-bottom">
            <span className="inline-block">{word}&nbsp;</span>
          </span>
        ))}
      </h2>
      {lede && <p className={`fade t-lede measure mt-5 ${light ? "text-ivory/75" : "text-ink/75"}`}>{lede}</p>}
      {children}
    </div>
  );
}
