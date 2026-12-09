"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import SectionHead from "../ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import { festivals, settings } from "@/content/site";
import { RIVER_COLORS } from "@/lib/paths";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function Tilt({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className="h-full [transform-style:preserve-3d]"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = ref.current!.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(ref.current, { rotateY: px * 14, rotateX: -py * 12, duration: 0.5, ease: "power2.out", transformPerspective: 900 });
      }}
      onPointerLeave={() => gsap.to(ref.current, { rotateY: 0, rotateX: 0, duration: 0.8, ease: "elastic.out(1,0.5)" })}
    >
      {children}
    </div>
  );
}

export default function FestivalRiver() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const dist = () => el.scrollWidth - window.innerWidth + 80;
        gsap.to(el, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: { trigger: section.current, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true },
        });
        gsap.to(".fest-wave", {
          attr: { d: "M0,40 C240,10 480,70 720,40 S1200,10 1440,40" },
          ease: "none",
          scrollTrigger: { trigger: section.current, start: "top top", end: () => `+=${dist()}`, scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: section },
  );

  return (
    <section ref={section} aria-labelledby="festivals" className="relative overflow-hidden bg-ivory py-20 md:flex md:h-[100svh] md:flex-col md:justify-center md:py-0">
      <div className={wrapCls}>
        <SectionHead
          id="festivals"
          deva="पर्व और उत्सव"
          title="Festivals through the year"
          lede="From Makar Sankranti in January to Ganga Dussehra in summer, the mandir fills with music, colour and seva. Dates for each festival are posted here as soon as they are set."
        />
      </div>

      <svg className="pointer-events-none absolute inset-x-0 bottom-[14%] hidden h-20 w-full md:block" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden>
        <path className="fest-wave" d="M0,40 C240,70 480,10 720,40 S1200,70 1440,40" fill="none" stroke={RIVER_COLORS.ganga} strokeOpacity=".35" strokeWidth="2" />
      </svg>

      <div className="mt-12 overflow-x-auto md:overflow-visible [scrollbar-width:none]">
        <div ref={track} className="flex w-max snap-x snap-mandatory gap-5 pl-12 pr-5 md:snap-none md:gap-8 md:pl-24">
          {festivals.map((f) => (
            <article key={f.name} className="w-[78vw] max-w-[340px] shrink-0 snap-start md:w-[340px]">
              <Tilt>
                <div className="group relative h-[440px] overflow-hidden rounded-[1.6rem] bg-night text-ivory">
                  <Image src={f.image} alt="" fill sizes="340px" className="object-cover opacity-80 transition-transform duration-[1.2s] ease-[var(--ease-river)] group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-transparent" />
                  <span className="absolute left-0 top-0 h-full w-1.5" style={{ background: RIVER_COLORS[f.river as keyof typeof RIVER_COLORS] }} />
                  <div className="absolute inset-x-0 bottom-0 p-6 [transform:translateZ(40px)]">
                    <p className="text-sm text-gold-soft">{f.season}</p>
                    <h3 className="font-display mt-1 text-[1.75rem] leading-tight">{f.name}</h3>
                    <p className="font-deva mt-1 text-lg text-ivory/75" lang="hi">
                      {f.devanagari}
                    </p>
                    <p className="mt-3 text-[0.95rem] text-ivory/85">{f.line}</p>
                  </div>
                </div>
              </Tilt>
            </article>
          ))}
          <article className="flex w-[78vw] max-w-[340px] shrink-0 snap-start flex-col justify-center rounded-[1.6rem] bg-sand p-8 md:w-[340px]">
            <p className="font-display t-2">Never miss a festival</p>
            <p className="mt-3 text-ink/75">Follow the mandir channel on WhatsApp for dates, timings and live streams.</p>
            <a href={settings.social.whatsapp} target="_blank" rel="noreferrer" className="btn btn-ink mt-6 w-fit">
              Join the WhatsApp channel
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
