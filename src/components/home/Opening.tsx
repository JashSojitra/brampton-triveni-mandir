"use client";

import { useRef, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AartiChip } from "../AartiClock";
import Magnetic from "../Magnetic";
import { settings } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const Petals = dynamic(() => import("../three/Petals"), { ssr: false });

/*
  The approach. One aerial photo of the mandir, split into three depth layers:
    back   the sky and neighbourhood, with the mandir painted out
    mandir the building itself, cut out
    fore   the lawn, trees and fence nearest the camera
  Every layer lives on one "stage" that keeps the photo's aspect ratio, so positions are
  written as percentages of the original 1672 x 941 frame and never drift between screens.
  Scrolling flies through the arched Lakshmi mural window into the mandir.
*/

// the arched mural window, as fractions of the stage
const WIN = { cx: 0.591, cy: 0.608, w: 0.066, h: 0.136 };

const chapters = [
  { href: "/events", title: "Events", line: "Sundarkand Path, bhajans and festivals" },
  { href: "/services", title: "Services", line: "Halls, pujas, jyotish and classes" },
  { href: "/our-story", title: "Our story", line: "From Prayag to Bartica to Brampton" },
];

export default function Opening() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const onReady = () => setReady(true);
    if ((window as unknown as { __trivReady?: boolean }).__trivReady) setReady(true);
    window.addEventListener("triveni:ready", onReady);
    return () => window.removeEventListener("triveni:ready", onReady);
  }, []);

  // entrance, after the preloader lifts
  useGSAP(
    () => {
      if (!ready) return;
      const q = gsap.utils.selector(root);
      const rivers = q<SVGPathElement>(".river");
      rivers.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: reduced ? 0 : len });
      });
      if (reduced) {
        gsap.set(q(".in"), { opacity: 1, y: 0 });
        return;
      }
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .fromTo(q(".layer-back"), { scale: 1.14 }, { scale: 1, duration: 2.6 }, 0)
        .fromTo(q(".layer-mandir"), { y: 60, opacity: 0, filter: "blur(10px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 2 }, 0.15)
        .fromTo(q(".layer-fore"), { yPercent: 60 }, { yPercent: 0, duration: 2 }, 0.3)
        .fromTo(q(".giant > span"), { yPercent: 110 }, { yPercent: 0, duration: 1.6, stagger: 0.045 }, 0.35)
        .to(rivers, { strokeDashoffset: 0, duration: 2.6, ease: "power2.inOut", stagger: 0.15 }, 0.5)
        .fromTo(q(".in"), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.08 }, 1.0);
    },
    { scope: root, dependencies: [ready, reduced] },
  );

  // scroll: dolly into the mandir and through the window
  useGSAP(
    () => {
      if (reduced) return;
      const q = gsap.utils.selector(root);
      // all measured relative to the sticky viewport, at scroll position zero of this section
      const geom = () => {
        const s = stage.current!;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const w = s.offsetWidth;
        const h = s.offsetHeight;
        const left = (vw - w) / 2;
        const top = vh - h;
        return { cx: left + WIN.cx * w, cy: top + WIN.cy * h, w: WIN.w * w, h: WIN.h * h, vw, vh };
      };
      const S1 = 3.2;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true },
      });
      tl.to(q(".copy-out"), { opacity: 0, y: -40, duration: 0.18 }, 0)
        .to(q(".giant-wrap"), { yPercent: -35, opacity: 0, duration: 0.4 }, 0)
        .to(q(".rivers"), { opacity: 0, duration: 0.3 }, 0)
        .to(q(".layer-back"), { scale: 1.35, duration: 0.6 }, 0)
        .to(q(".layer-mandir-scale"), { scale: S1, duration: 0.6, ease: "power1.in" }, 0)
        .to(q(".layer-fore"), { scale: 2.6, yPercent: 30, filter: "blur(12px)", opacity: 0, duration: 0.4 }, 0)
        // the portal grows with the window it sits in
        .fromTo(
          q(".portal"),
          { left: () => geom().cx - geom().w / 2, top: () => geom().cy - geom().h / 2, width: () => geom().w, height: () => geom().h, opacity: 0 },
          {
            left: () => geom().cx - (geom().w * S1) / 2,
            top: () => geom().cy - (geom().h * S1) / 2,
            width: () => geom().w * S1,
            height: () => geom().h * S1,
            opacity: 1,
            duration: 0.6,
            ease: "power1.in",
          },
          0,
        )
        // then it opens to fill the screen
        .to(q(".portal"), { left: () => -geom().vw * 0.08, top: () => -geom().vh * 0.75, width: () => geom().vw * 1.16, height: () => geom().vh * 1.9, duration: 0.4, ease: "power2.inOut" }, 0.6)
        .fromTo(q(".portal img"), { scale: 1.6 }, { scale: 1, duration: 1 }, 0)
        .to(q(".layer-mandir"), { opacity: 0, duration: 0.15 }, 0.85)
        .fromTo(q(".inside-caption"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.12 }, 0.86);
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <section ref={root} aria-label="Welcome" className="on-night relative h-[220vh] bg-[#0b2232] text-ivory">
      <div className="grain sticky top-0 h-[100svh] overflow-hidden">
        {/* the stage keeps the photo's proportions and sits on the bottom edge */}
        <div ref={stage} className="absolute bottom-0 left-1/2 aspect-[1672/941] w-[max(100vw,177.7svh)] -translate-x-1/2 [container-type:inline-size] max-md:portrait:bottom-[4svh] max-md:portrait:w-[240vw]">
          <div className="layer-back absolute inset-0 origin-[59%_61%]">
            <Image src="/img/approach/back.webp" alt="" fill priority sizes="100vw" className="object-cover" />
          </div>
          {/* on phones the stage starts partway down; melt its top edge into the night sky */}
          <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-[30%] bg-gradient-to-b from-[#0b2232] to-transparent max-md:portrait:block" />
          {/* dusk wash over the sky so the light type reads */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,24,36,.8)_0%,rgba(12,36,51,.4)_30%,rgba(12,36,51,0)_52%)]" />

          <svg className="rivers pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1672 941" aria-hidden>
            <path className="river" d="M-40,140 C220,120 420,250 640,250 C800,250 900,270 978,312" fill="none" stroke="#3e94b8" strokeWidth="3.2" strokeLinecap="round" />
            <path className="river" d="M760,-40 C800,60 880,120 920,190 C950,240 965,280 978,312" fill="none" stroke="#8ca43e" strokeWidth="3.2" strokeLinecap="round" />
            <path className="river" d="M1712,170 C1480,170 1320,250 1180,270 C1080,284 1020,296 978,312" fill="none" stroke="#e6bc2e" strokeWidth="3.2" strokeLinecap="round" />
          </svg>

          {/* the name sits behind the shikharas */}
          <div className="giant-wrap absolute inset-x-0 bottom-[49.5%] text-center">
            <p className="in mb-[0.6cqw] text-[max(14px,1.15cqw)] font-semibold tracking-[0.02em] text-ivory/85">
              Brampton <span className="font-deva ml-2 text-gold-soft" lang="hi">{settings.devanagari}</span>
            </p>
            <h1 className="font-display leading-[0.8]">
              <span className="sr-only">Brampton Triveni Mandir and Community Centre</span>
              <span aria-hidden className="giant inline-flex overflow-hidden pb-[0.04em] text-[min(15cqw,21vw)] font-[900] tracking-[-0.045em] text-ivory">
                {"TRIVENI".split("").map((c, i) => (
                  <span key={i} className="inline-block">
                    {c}
                  </span>
                ))}
              </span>
            </h1>
          </div>

          <div className="layer-mandir absolute left-[31.82%] top-[31.88%] h-[47.61%] w-[40.19%]">
            <div className="layer-mandir-scale absolute inset-0" style={{ transformOrigin: "67.9% 60.7%" }}>
              <Image src="/img/approach/mandir.webp" alt="" fill priority sizes="45vw" className="object-contain" />
            </div>
          </div>
        </div>

        {!reduced && <Petals />}

        <div className="pointer-events-none absolute bottom-0 left-1/2 aspect-[1672/941] w-[max(100vw,177.7svh)] -translate-x-1/2 max-md:portrait:bottom-[4svh] max-md:portrait:w-[240vw]">
          <div className="layer-fore absolute left-0 top-[81.83%] h-[18.17%] w-full origin-bottom">
            <Image src="/img/approach/fore.webp" alt="" fill sizes="100vw" className="object-cover" />
          </div>
        </div>

        {/* the window into the mandir */}
        <div className="portal absolute overflow-hidden rounded-t-[50%_38%] opacity-0" style={{ left: -9999, top: 0, width: 10, height: 10 }} aria-hidden>
          <Image src="/img/festival-crowd-2.webp" alt="" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-night/10" />
        </div>

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgba(7,24,36,.55)_100%)]" />
        <div className="copy-out pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-night/90 via-night/45 to-transparent max-md:portrait:h-[22%]" />
        <div className="copy-out pointer-events-none absolute bottom-0 left-0 h-[70%] w-[70%] bg-[radial-gradient(70%_70%_at_0%_100%,rgba(7,24,36,.75),transparent)] max-md:portrait:hidden" />

        {/* words over the lawn */}
        <div className="copy-out absolute inset-x-0 bottom-0 mx-auto flex max-w-[92rem] flex-wrap items-end justify-between gap-8 px-5 pb-28 md:px-8 md:pb-12 max-md:portrait:bottom-auto max-md:portrait:top-[92px] max-md:portrait:pb-0">
          <div className="max-w-[34rem]">
            <p className="in t-lede text-ivory/90">
              A Hindu mandir and community centre where three rivers of faith, family and seva meet. {settings.hours.label}.
            </p>
            <div className="in mt-6 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Link href="/visit" className="btn btn-gold">
                  Plan your visit
                </Link>
              </Magnetic>
              <Magnetic>
                <Link href="/world" className="btn btn-ghost-light">
                  Explore the Sangam world
                </Link>
              </Magnetic>
            </div>
            <div className="in mt-6 hidden sm:block">
              <AartiChip />
            </div>
          </div>

          <ol className="hidden gap-3 xl:flex">
            {chapters.map((c, i) => (
              <li key={c.title} className="in">
                <Link href={c.href} className="group flex w-[15.5rem] gap-3 rounded-2xl bg-night/45 p-4 ring-1 ring-ivory/15 backdrop-blur-md transition-colors hover:bg-night/70 hover:ring-gold/60">
                  <span className="font-display text-2xl font-[800] text-gold">{i + 1}</span>
                  <span>
                    <span className="block font-semibold">{c.title}</span>
                    <span className="block text-sm text-ivory/70">{c.line}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>

        <p className="inside-caption font-display absolute bottom-10 left-5 max-w-md text-[clamp(1.6rem,3vw,2.6rem)] font-[800] leading-[1.05] opacity-0 md:left-8">
          Inside the mandir, after Project Saundaryam.
        </p>
      </div>
    </section>
  );
}
