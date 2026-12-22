"use client";

import { useEffect, useRef, useState } from "react";
import Image from "@/components/ui/SiteImage";
import Link from "next/link";
import { gsap } from "gsap";
import { motion, useScroll, useSpring } from "motion/react";
import SectionHead from "../ui/SectionHead";
import Deva from "../ui/Deva";
import { wrapCls } from "@/lib/ui";
import { festivals, settings } from "@/content/site";
import { RIVER_COLORS } from "@/lib/paths";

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

function Arrow({ dir, onClick, disabled }: { dir: -1 | 1; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir < 0 ? "Previous festivals" : "Next festivals"}
      className="grid h-12 w-12 place-items-center rounded-full bg-ink text-ivory transition-all hover:bg-terra-deep active:scale-90 disabled:bg-ink/15 disabled:text-ink/40"
    >
      <svg viewBox="0 0 24 24" className={`h-5 w-5 ${dir < 0 ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </button>
  );
}

/** Festivals as a swipeable strip with arrows and a progress bar, so it never adds page length. */
export default function FestivalRiver({ showAllLink = false, stories = {} }: { showAllLink?: boolean; stories?: Record<string, string> }) {
  const track = useRef<HTMLDivElement>(null);
  const { scrollXProgress } = useScroll({ container: track });
  const progress = useSpring(scrollXProgress, { stiffness: 200, damping: 30 });
  const [edge, setEdge] = useState<{ start: boolean; end: boolean }>({ start: true, end: false });

  useEffect(() => {
    const el = track.current!;
    const onScroll = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const page = (dir: number) => {
    const el = track.current!;
    el.scrollBy({ left: dir * Math.max(320, el.clientWidth * 0.8), behavior: "smooth" });
  };

  return (
    <section aria-labelledby="festivals" className="relative overflow-hidden bg-ivory py-24 md:py-32">
      <div className={`${wrapCls} flex flex-wrap items-end justify-between gap-6`}>
        <SectionHead
          id="festivals"
          deva="पर्व और उत्सव"
          title="Festivals through the year"
          lede="Our flagship celebrations, from Maha Shivratri to Old Year's Night. Dates are posted as soon as they're set."
        />
        <div className="flex items-center gap-3">
          {showAllLink && (
            <Link href="/events#festivals" className="btn bg-sand text-ink hover:bg-gold-soft">
              Festival calendar
            </Link>
          )}
          <Arrow dir={-1} onClick={() => page(-1)} disabled={edge.start} />
          <Arrow dir={1} onClick={() => page(1)} disabled={edge.end} />
        </div>
      </div>

      <div
        ref={track}
        tabIndex={0}
        aria-label="Festivals, scroll sideways"
        className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain scroll-smooth md:snap-proximity pb-4 pl-12 pr-5 [scrollbar-width:none] md:gap-7 md:pl-24 [&::-webkit-scrollbar]:hidden"
        data-lenis-prevent-horizontal
      >
        {festivals.map((f) => {
          const story = stories[f.key];
          const cls = "group relative block h-[430px] overflow-hidden rounded-[1.6rem] bg-night text-ivory";
          return (
          <article key={f.name} className="w-[78vw] max-w-[330px] shrink-0 snap-start md:w-[330px]">
            <Tilt>
              {story ? (
                <Link href={`/stories/${story}`} className={cls}>
                <Image src={f.image} alt="" fill sizes="330px" className="object-cover opacity-80 transition-transform duration-[1.2s] ease-[var(--ease-river)] group-hover:scale-110" />
                <div className="absolute inset-0 scrim-up [--scrim-a:0.95]" />
                <span className="absolute left-0 top-0 h-full w-1.5" style={{ background: RIVER_COLORS[f.river as keyof typeof RIVER_COLORS] }} />
                <div className="absolute inset-x-0 bottom-0 p-6 [transform:translateZ(40px)]">
                  <p className="text-sm font-semibold text-gold-soft">{f.season}</p>
                  <h3 className="font-display mt-1 text-2xl font-extrabold leading-tight">{f.name}</h3>
                  <p className="mt-1 font-deva text-lg text-ivory/75" lang="hi">
                    {f.devanagari}
                  </p>
                  <p className="mt-3 text-base text-ivory/85">{f.line}</p>
                  {story && (
                    <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-gold px-3.5 py-1.5 text-sm font-bold text-ink">
                      Read last year&apos;s story
                    </p>
                  )}
                </div>
              </Link>
              ) : (
                <div className={cls}>
                <Image src={f.image} alt="" fill sizes="330px" className="object-cover opacity-80 transition-transform duration-[1.2s] ease-[var(--ease-river)] group-hover:scale-110" />
                <div className="absolute inset-0 scrim-up [--scrim-a:0.95]" />
                <span className="absolute left-0 top-0 h-full w-1.5" style={{ background: RIVER_COLORS[f.river as keyof typeof RIVER_COLORS] }} />
                <div className="absolute inset-x-0 bottom-0 p-6 [transform:translateZ(40px)]">
                  <p className="text-sm font-semibold text-gold-soft">{f.season}</p>
                  <h3 className="font-display mt-1 text-2xl font-extrabold leading-tight">{f.name}</h3>
                  <p className="mt-1 font-deva text-lg text-ivory/75" lang="hi">
                    {f.devanagari}
                  </p>
                  <p className="mt-3 text-base text-ivory/85">{f.line}</p>
                  {story && (
                    <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-gold px-3.5 py-1.5 text-sm font-bold text-ink">
                      Read last year&apos;s story
                    </p>
                  )}
                </div>
              </div>
              )}
            </Tilt>
          </article>
          );
        })}
        <article className="flex w-[78vw] max-w-[330px] shrink-0 snap-start flex-col justify-center rounded-[1.6rem] bg-sand p-8 md:w-[330px]">
          <Deva hi="पर्व और उत्सव" size="sm" />
          <p className="font-display t-2 mt-3">Never miss a festival</p>
          <p className="mt-3 text-ink/75">Dates, timings and live streams go out first on the mandir&apos;s WhatsApp channel.</p>
          <a href={settings.social.whatsapp} target="_blank" rel="noreferrer" className="btn btn-ink mt-6 w-fit">
            Join the WhatsApp channel
          </a>
        </article>
      </div>

      <div className={`${wrapCls} mt-6`}>
        <div className="h-1 overflow-hidden rounded-full bg-ink/10">
          <motion.div className="h-full origin-left rounded-full bg-gradient-to-r from-ganga via-gold to-leaf" style={{ scaleX: progress }} />
        </div>
      </div>
    </section>
  );
}
