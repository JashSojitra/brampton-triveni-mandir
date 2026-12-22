"use client";

import { useRef } from "react";
import Image from "@/components/ui/SiteImage";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import SectionHead from "../ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import { weeklyPrograms } from "@/content/site";
import { isLite } from "@/lib/lite";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const tone = {
  ganga: "bg-ganga-deep text-ivory",
  yamuna: "bg-[#4d5d22] text-ivory",
  saraswati: "bg-gold text-ink",
} as const;

export default function WeeklyRhythm() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (isLite() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const cards = gsap.utils.toArray<HTMLElement>(".program-card");
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(card.querySelector(".card-dim"), { opacity: 0.55, ease: "none", scrollTrigger: { trigger: next, start: "top bottom", end: "top 18%", scrub: true } });
        gsap.to(card.querySelector(".card-inner"), {
          scale: 0.9,
          ease: "none",
          scrollTrigger: { trigger: next, start: "top bottom", end: "top 18%", scrub: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <section aria-labelledby="weekly" className="bg-ivory pb-28 pt-28">
      <div className={wrapCls}>
        <SectionHead
          id="weekly"
          deva="साप्ताहिक कार्यक्रम"
          title="The rhythm of the week"
          lede="Five gatherings anchor every week at Triveni. Each ends with aarti and a shared meal, and any of them can be sponsored for a birthday, anniversary or in memory of a loved one."
        />
        <div ref={ref} className="mt-16">
          {weeklyPrograms.map((p, i) => (
            <article key={p.title} className="program-card pb-6 md:sticky" style={{ top: `calc(88px + ${i * 14}px)` }}>
              <div className={`card-inner relative grid origin-top overflow-hidden rounded-[2rem] md:grid-cols-[1.1fr_1fr] ${tone[p.river]}`}>
                <span className="card-dim pointer-events-none absolute inset-0 z-10 bg-night opacity-0" aria-hidden />
                <div className="flex flex-col justify-between gap-10 p-7 md:p-12">
                  <div>
                    <p className="font-display text-xl opacity-80">{p.day}</p>
                    <h3 className="font-display t-1 mt-2">{p.title}</h3>
                    <p className="font-deva mt-2 text-xl opacity-80" lang="hi">
                      {p.devanagari}
                    </p>
                  </div>
                  <div>
                    <p className="text-2xl font-semibold">{p.time}</p>
                    <p className="mt-2 max-w-md opacity-85">{p.detail}</p>
                  </div>
                </div>
                <div className="relative min-h-[240px] md:min-h-[420px]">
                  <Image src={p.image} alt="" fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-8 text-ink/75">
          You can sponsor any of these programs for your family. <Link href="/get-involved#sponsor" className="link-underline font-semibold text-terra-deep">See sponsorship options</Link>
        </p>
      </div>
    </section>
  );
}
