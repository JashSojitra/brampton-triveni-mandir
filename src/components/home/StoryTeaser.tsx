"use client";

import { useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import SectionHead from "../ui/SectionHead";
import ArchPhoto from "../ui/ArchPhoto";
import { wrapCls } from "@/lib/ui";
import { features, settings } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const places = [
  { place: "Prayag", rivers: "Ganga, Yamuna, Saraswati", image: "/img/p/home-story-prayag.webp" },
  { place: "Bartica", rivers: "Essequibo, Cuyuni, Mazaruni", image: "/img/p/home-story-bartica.webp" },
  { place: "Brampton", rivers: "Families, faith and seva", image: "/img/p/home-story-brampton.webp" },
];

/** The three sangams in one band, with the community's numbers counting up. */
export default function StoryTeaser() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const nums = gsap.utils.toArray<HTMLElement>(".st-num");
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      nums.forEach((n) => {
        const o = { v: 0 };
        gsap.to(o, {
          v: Number(n.dataset.to),
          duration: 2,
          ease: "power3.out",
          scrollTrigger: { trigger: n, start: "top 85%" },
          onUpdate: () => (n.textContent = Math.round(o.v).toLocaleString("en-CA")),
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-labelledby="story-teaser" className="bg-sand py-24 md:py-32">
      <div className={wrapCls}>
        <div className="grid gap-12 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <SectionHead
              id="story-teaser"
              deva="त्रिवेणी संगम"
              title="One Name, Three Sangams"
              lede="Triveni means the meeting of three rivers. Our story crosses three of them, from India to Guyana to Brampton."
            >
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/our-story" className="btn btn-ink">
                  Read our story
                </Link>
                {features.world && (
                  <Link href="/world" className="btn bg-ivory text-ink ring-1 ring-ink/15 hover:bg-gold">
                    Walk the Triveni world in 3D
                  </Link>
                )}
              </div>
            </SectionHead>
          </div>
          <dl className="grid grid-cols-3 gap-3 md:col-span-6 md:gap-4">
            {settings.stats.map((s) => (
              <div key={s.label} className="min-w-0 border-t-2 border-terra/30 pt-4 [container-type:inline-size]">
                <dd className="font-display whitespace-nowrap text-[min(3.6rem,18cqw)] font-black leading-none tracking-[-0.03em] text-terra-deep [font-variant-numeric:tabular-nums]">
                  <span className="st-num" data-to={s.value}>
                    {s.value.toLocaleString("en-CA")}
                  </span>
                  {s.suffix}
                </dd>
                <dt className="mt-2 text-sm text-ink/70">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <ol className="-mr-5 mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 pr-5 [scrollbar-width:none] md:mr-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pr-0 [&::-webkit-scrollbar]:hidden">
          {places.map((p, i) => (
            <li key={p.place} className="w-[68vw] shrink-0 snap-start md:w-auto">
              <ArchPhoto src={p.image} alt="" className="aspect-[4/5] w-full" sizes="(min-width: 768px) 30vw, 90vw" />
              <p className="mt-5 text-sm font-semibold text-terra">The {["first", "second", "third"][i]} sangam</p>
              <h3 className="font-display t-2 mt-1">{p.place}</h3>
              <p className="mt-1 text-ink/70">{p.rivers}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
