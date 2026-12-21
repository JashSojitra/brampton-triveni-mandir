"use client";

import { useRef } from "react";
import Image from "@/components/ui/SiteImage";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import SectionHead from "../ui/SectionHead";
import ArchPhoto from "../ui/ArchPhoto";
import Deva from "../ui/Deva";
import Magnetic from "../Magnetic";
import { wrapCls } from "@/lib/ui";
import { community, highlights, monthly, weeklyKatha } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function Sundarkand() {
  const h = highlights[0];
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(".sk-deva", { xPercent: 8 }, { xPercent: -18, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } });
    },
    { scope: ref },
  );
  return (
    <article ref={ref} id="sundarkand" className="on-night relative mt-16 scroll-mt-28 overflow-hidden rounded-[2.4rem] bg-night text-ivory">
      <p className="sk-deva font-deva pointer-events-none absolute -bottom-6 left-0 whitespace-nowrap text-[clamp(6rem,16vw,15rem)] leading-none text-white/[0.06]" aria-hidden lang="hi">
        {h.devanagari} {h.devanagari}
      </p>
      <div className="relative grid gap-10 p-7 md:grid-cols-12 md:p-14">
        <div className="flex flex-col justify-between gap-10 md:col-span-6">
          <div>
            <p className="inline-flex rounded-full bg-gold px-3 py-1 text-sm font-semibold text-ink">{h.when}</p>
            <h3 className="font-display t-1 mt-6">{h.name}</h3>
            <p className="mt-2">
              <Deva hi={h.devanagari} light />
            </p>
            <p className="t-lede mt-6 max-w-lg text-ivory/80">{h.body}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {h.actions.map((a, i) => (
              <Magnetic key={a.label}>
                <a href={a.href} target="_blank" rel="noreferrer" className={`btn ${i === 0 ? "btn-gold" : "btn-ghost-light"}`}>
                  {a.label}
                </a>
              </Magnetic>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-5 gap-4 md:col-span-6">
          <ArchPhoto src={h.image} alt="Shri Hanuman Ji murti adorned for Sundarkand Path" className="col-span-3 aspect-[3/4] w-full" sizes="(min-width: 768px) 30vw, 60vw" />
          <div className="col-span-2 flex flex-col gap-4 pt-16">
            {h.extra.map((src) => (
              <div key={src} className="relative aspect-square overflow-hidden rounded-2xl">
                <Image src={src} alt="Devotees chanting Sundarkand in the mandir hall" fill sizes="20vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

function Bars() {
  // a little dholak-and-harmonium equaliser, playing only while the card is on screen
  return (
    <div className="flex h-16 items-end gap-1.5" aria-hidden>
      {Array.from({ length: 14 }).map((_, i) => (
        <span
          key={i}
          className="eq w-2 origin-bottom rounded-full bg-ink"
          style={{ height: "100%", animationDelay: `${(i * 137) % 900}ms`, animationDuration: `${700 + ((i * 89) % 500)}ms` }}
        />
      ))}
    </div>
  );
}

function BhajanJam() {
  const h = highlights[1];
  return (
    <article id="bhajan" className="relative mt-6 grid scroll-mt-28 overflow-hidden rounded-[2.4rem] bg-gold md:grid-cols-12">
      <div className="relative min-h-[300px] md:col-span-5 md:min-h-[460px]">
        <Image src={h.image} alt="Musicians leading bhajans with harmonium and tabla in a full hall" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-col justify-between gap-10 p-7 md:col-span-7 md:p-14">
        <div>
          <Bars />
          <h3 className="font-display t-1 mt-8">{h.name}</h3>
          <p className="mt-2">
            <Deva hi={h.devanagari} />
          </p>
          <p className="t-lede mt-6 max-w-lg text-ink/85">{h.body}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <a href={h.actions[0].href} target="_blank" rel="noreferrer" className="btn btn-ink">
            {h.actions[0].label}
          </a>
          <span className="text-sm text-ink/70">{h.when}</span>
        </div>
      </div>
    </article>
  );
}

export default function Events() {
  return (
    <section aria-labelledby="events" className="bg-ivory pt-28 md:pt-36">
      <div className={wrapCls}>
        <SectionHead
          id="events"
          deva="कार्यक्रम"
          title="Two gatherings not to miss"
          lede="Something happens at Triveni almost every day. These two are the heart of the community."
        />
        <Sundarkand />
        <BhajanJam />

        <div className="mt-24">
          <h3 data-sangam className="font-display t-2">Every week</h3>
          <p className="mt-3 max-w-xl text-lg text-ink/70">A katha runs through each weekly program, a little more every week. Come once, or follow it all the way through.</p>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {weeklyKatha.map((k) => (
              <li key={k.day} className="flex flex-col rounded-3xl bg-sand p-6 ring-1 ring-ink/10 md:p-7">
                <p className="text-sm font-semibold text-terra-deep">Every {k.day}</p>
                <p className="mt-4 font-deva text-3xl leading-tight text-ink">{k.devanagari}</p>
                <p className="font-display mt-2 text-2xl leading-tight">{k.name}</p>
                <p className="mt-3 text-base text-ink/70">{k.note}</p>
                <p className="mt-auto pt-5 text-base font-semibold text-ink/80">{k.time}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-24 grid gap-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <h3 data-sangam className="font-display t-2">Every month</h3>
            <ul className="mt-6 border-t border-ink/15">
              {monthly.map((m) => (
                <li key={m.name} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-ink/15 py-4">
                  <span className="font-display text-xl">{m.name}</span>
                  <span className="text-base text-ink/65">{m.note}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <h3 className="font-display t-2">Community gatherings</h3>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2">
              {community.map((c) => (
                <li key={c.name} className={`group ${c.wide ? "sm:col-span-2" : ""}`}>
                  <div className={`relative overflow-hidden rounded-2xl ${c.wide ? "aspect-[16/9]" : "aspect-[4/3]"}`}>
                    <Image src={c.image} alt="" fill sizes={c.wide ? "(min-width: 768px) 45vw, 90vw" : "(min-width: 768px) 22vw, 45vw"} className="object-cover transition-transform duration-[1.1s] ease-[var(--ease-river)] group-hover:scale-105" />
                  </div>
                  <p className="font-display mt-3 text-xl">{c.name}</p>
                  <p className="text-base text-ink/65">{c.note}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
