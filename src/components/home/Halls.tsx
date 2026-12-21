"use client";

import { useEffect, useRef, useState } from "react";
import Image from "@/components/ui/SiteImage";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import SectionHead from "../ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import Magnetic from "../Magnetic";
import dynamic from "next/dynamic";

// Swiper reads the clock while it sets up, so it only runs in the browser
const Coverflow = dynamic(() => import("../ui/Coverflow"), {
  ssr: false,
  loading: () => <div className="mx-auto aspect-[4/3] w-[78vw] max-w-[440px] rounded-[1.4rem] bg-night-2" aria-hidden />,
});
import { hallAmenities, halls, occasions, settings } from "@/content/site";

function HallCard({ hall, index }: { hall: (typeof halls)[number]; index: number }) {
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    if (!hover) return;
    const id = setInterval(() => setI((v) => (v + 1) % hall.images.length), 1400);
    return () => clearInterval(id);
  }, [hover, hall.images.length]);

  return (
    <article
      className={`group ${index === 1 ? "md:mt-28" : ""}`}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => {
        setHover(false);
        setI(0);
      }}
    >
      <div className="arch relative aspect-[4/5] overflow-hidden bg-night-2">
        <AnimatePresence initial={false}>
          <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
            <Image src={hall.images[i]} alt={`${hall.name} set up for an event`} fill sizes="(min-width: 768px) 40vw, 90vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1.5 pb-4">
          {hall.images.map((_, d) => (
            <span key={d} className={`h-1.5 rounded-full transition-all duration-500 ${d === i ? "w-6 bg-gold" : "w-1.5 bg-ivory/60"}`} />
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-baseline justify-between gap-4">
        <h3 className="font-display t-2">{hall.name}</h3>
        <span className="font-deva text-xl text-gold" lang="hi">{hall.devanagari}</span>
      </div>
      <p className="mt-2 max-w-md text-ivory/75">{hall.summary}</p>
    </article>
  );
}

function Occasions() {
  const [active, setActive] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 160, damping: 20 });
  const sy = useSpring(y, { stiffness: 160, damping: 20 });

  return (
    <div
      ref={box}
      className="relative mt-24"
      onPointerMove={(e) => {
        const r = box.current!.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
      onPointerLeave={() => setActive(null)}
    >
      <h3 className="font-display text-xl text-gold-soft">Made for</h3>
      <ul className="mt-3 border-t border-ivory/15">
        {occasions.map((o, i) => (
          <li key={o.label} onPointerEnter={() => setActive(i)} className="border-b border-ivory/15">
            <span className={`font-display block py-4 text-4xl leading-tight transition-all duration-500 ${active === null || active === i ? "text-ivory" : "text-ivory/30"} ${active === i ? "md:translate-x-6" : ""}`}>
              {o.label}
            </span>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {active !== null && (
          <motion.div
            key="trail"
            className="pointer-events-none absolute left-0 top-0 z-10 hidden h-56 w-44 md:block"
            style={{ x: sx, y: sy, translateX: "30px", translateY: "-60%" }}
            initial={{ opacity: 0, scale: 0.7, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 4 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.35 }}
          >
            <div className="arch relative h-full w-full overflow-hidden">
              <Image src={occasions[active].image} alt="" fill sizes="180px" className="object-cover" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Halls() {
  return (
    <section aria-labelledby="halls" className="on-night relative overflow-hidden bg-night py-28 text-ivory md:py-40">
      <div className="pointer-events-none absolute -right-40 top-20 h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle,rgba(62,148,184,.25),transparent_65%)]" />
      <div className={wrapCls}>
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <SectionHead
              id="halls"
              light
              deva="उत्सव भवन"
              title="Two halls for life's biggest days"
              lede="Hold your wedding, reception, birthday or cultural show at the mandir, with catering, sound and a Panditji for your puja all in one place."
            />
          </div>
          <div className="flex flex-wrap gap-3 md:col-span-5 md:justify-end">
            <Magnetic>
              <a href="/halls#request" className="btn btn-gold">
                Request a date
              </a>
            </Magnetic>
            <a href={settings.phoneHref} className="btn btn-ghost-light">
              Call {settings.phone}
            </a>
          </div>
        </div>

        <div className="mt-20 grid gap-16 md:grid-cols-2 md:gap-12">
          {halls.map((h, i) => (
            <HallCard key={h.name} hall={h} index={i} />
          ))}
        </div>

        <div className="mt-24">
          <h3 className="font-display t-2">Look around</h3>
          <p className="mt-2 max-w-xl text-ivory/75">Real events in both halls. Swipe, drag or use the arrow keys.</p>
          <div className="-mx-5 mt-10 md:mx-0">
            <Coverflow
              label="Photos of the halls"
              slides={[
                ...halls.flatMap((h) => h.images.map((src) => ({ src, alt: `${h.name} set up for an event`, caption: h.name }))),
                ...occasions.map((o) => ({ src: o.image, alt: o.label, caption: o.label })),
              ].filter((s, i, a) => a.findIndex((x) => x.src === s.src) === i)}
            />
          </div>
        </div>

        <div className="mt-20">
          <h3 className="font-display text-xl text-gold-soft">Included or on request</h3>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {hallAmenities.map((a) => (
              <li key={a} className="rounded-full px-4 py-2 text-sm ring-1 ring-ivory/25">
                {a}
              </li>
            ))}
          </ul>
        </div>

        <Occasions />
      </div>
    </section>
  );
}
