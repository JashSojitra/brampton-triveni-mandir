"use client";

import { useRef, useState } from "react";
import Image from "@/components/ui/SiteImage";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import SectionHead from "../ui/SectionHead";
import AutoCarousel from "../ui/AutoCarousel";
import { wrapCls } from "@/lib/ui";
import { settings } from "@/content/site";
import { saundaryamPhotos, shivaFinished, shivaJourney, type Photo } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Where the k-th photo of a step sits: alone it fills the frame, a pair overlaps, three or four make a loose collage. */
function place(photos: Photo[], k: number) {
  if (photos.length === 1) return "inset-0";
  if (photos.length > 2) return ["left-0 top-0 h-[52%] w-[50%]", "right-0 top-[3%] h-[52%] w-[50%]", "bottom-[1%] left-[2%] h-[50%] w-[49%]", "bottom-[-2%] right-[1%] h-[50%] w-[49%]"][k];
  if (photos[k].wide) return k === 0 ? "left-0 top-0 aspect-[4/3] w-[94%]" : "bottom-0 right-0 aspect-[16/10] w-[88%]";
  return k === 0 ? "left-0 top-0 h-[78%] w-[72%]" : "bottom-0 right-0 h-[62%] w-[58%]";
}

/** The photos for the active year pop up in a stack; years without photos show a tidy placeholder. */
function PhotoStage({ active }: { active: number }) {
  const step = shivaJourney[active];
  return (
    <div className="relative aspect-[4/5] w-full max-w-[460px]">
      <AnimatePresence mode="popLayout" initial={false}>
        {step.photos.length ? (
          step.photos.map((ph, k) => (
            <motion.figure
              key={`${step.year}-${ph.src}`}
              className={`absolute overflow-hidden rounded-[1.6rem] bg-sand shadow-[0_30px_60px_-25px_rgba(12,36,51,.55)] ring-4 ring-ivory ${place(step.photos, k)}`}
              initial={{ opacity: 0, scale: 0.8, rotate: k % 2 ? 6 : -6, y: 40 }}
              animate={{ opacity: 1, scale: 1, rotate: k % 2 ? 2.5 : -2, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -30, transition: { duration: 0.25 } }}
              transition={{ type: "spring", stiffness: 220, damping: 20, delay: k * 0.12 }}
            >
              <Image src={ph.src} alt={ph.alt} fill sizes="(min-width: 768px) 30vw, 80vw" className="object-cover" />
            </motion.figure>
          ))
        ) : (
          <motion.div
            key={`${step.year}-empty`}
            className="absolute inset-0 grid place-items-center rounded-[1.6rem] border-2 border-dashed border-terra/35 bg-sand/70 p-8 text-center"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 240, damping: 22 }}
          >
            <div>
              <svg viewBox="0 0 24 24" className="mx-auto h-10 w-10 text-terra/60" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <circle cx="9" cy="10" r="1.6" />
                <path d="M21 16l-5-5-8 8" />
              </svg>
              <p className="font-display mt-4 text-2xl font-extrabold">{step.year}</p>
              <p className="mt-1 text-sm text-ink/60">Photos from this stage are coming soon.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.span
        key={step.year}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
        className="font-display absolute -bottom-5 -left-3 z-10 rounded-full bg-gold px-5 py-2 text-2xl font-black tracking-[-0.03em] text-ink shadow-[0_10px_24px_-8px_rgba(171,114,95,.6)]"
      >
        {step.year}
      </motion.span>
    </div>
  );
}

export default function Projects() {
  const ref = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 60%", "end 60%"] });
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  useGSAP(
    () => {
      const steps = gsap.utils.toArray<HTMLElement>(".journey-step");
      steps.forEach((el, i) => {
        // entering a year (in either direction) makes it active; the last year stays active once passed
        ScrollTrigger.create({
          trigger: el,
          start: "top 60%",
          end: i === steps.length - 1 ? "max" : "bottom 60%",
          onEnter: () => setActive(i),
          onEnterBack: () => setActive(i),
          onLeaveBack: () => i > 0 && setActive(i - 1),
        });
      });
    },
    { scope: ref },
  );

  return (
    <section aria-labelledby="projects" className="bg-ivory pb-28 pt-10 md:pb-40">
      <div className={wrapCls}>
        <SectionHead id="projects" deva="सेवा परियोजनाएँ" title="What We Have Built Together" lede="Two projects the Triveni family carried from an idea to a finished offering." />

        {/* Saundaryam */}
        <div className="mt-20 grid items-center gap-12 md:grid-cols-12">
          <AutoCarousel photos={saundaryamPhotos} label="Project Saundaryam photos" className="aspect-[4/3] md:col-span-7" />
          <div className="md:col-span-5">
            <p className="inline-flex items-center gap-2 rounded-full bg-leaf/20 px-3 py-1 text-sm font-semibold text-[#4d5d22]">
              <span className="h-2 w-2 rounded-full bg-leaf" /> Completed
            </p>
            <h3 className="font-display t-1 mt-4">Project Saundaryam</h3>
            <p className="t-lede mt-5 text-ink/80">
              The whole interior of the mandir was redesigned, with decorative fibreglass work brought from India. The community raised $600,000 to make it happen, including a music and dinner evening on February 10, 2024.
            </p>
          </div>
        </div>

        {/* Shiva murti journey */}
        <div ref={ref} className="mt-32">
          <div className="max-w-2xl">
            <h3 className="font-display t-1">The 50 ft Bhagwan Shiva Murti, Guyana</h3>
            <p className="t-lede mt-4 text-ink/75">
              Conceived by Pandit Munesh Dhanrajh for Badrinaath Ashram on the Essequibo Coast, and described as the largest Shiva murti in South America.
            </p>
            <a href={settings.guyana.url} target="_blank" rel="noreferrer" className="btn btn-gold mt-6">Visit Badrinaath Ashram&apos;s website</a>
          </div>

          <div className="mt-14 grid gap-12 md:grid-cols-12">
            <div className="hidden md:col-span-5 md:block">
              <div className="sticky top-28">
                <PhotoStage active={active} />
              </div>
            </div>
            <ol ref={list} className="relative md:col-span-6 md:col-start-7">
              <span className="absolute bottom-4 left-[7px] top-4 w-[2px] bg-ink/10" aria-hidden />
              <motion.span className="absolute left-[7px] top-4 w-[2px] origin-top bg-gradient-to-b from-gold to-terra" style={{ scaleY: line, bottom: 16 }} aria-hidden />
              {shivaJourney.map((s, i) => (
                <li key={s.year} className="journey-step relative pb-20 pl-10 last:pb-0 md:pb-[28svh]">
                  <span className={`absolute left-0 top-2 h-4 w-4 rounded-full border-2 transition-all duration-500 ${i <= active ? "scale-110 border-gold bg-gold" : "border-ink/25 bg-ivory"}`} aria-hidden />
                  <p className={`font-display text-4xl font-black leading-none tracking-[-0.04em] transition-colors duration-500 ${i === active ? "text-terra-deep" : "text-ink/30"}`}>{s.year}</p>
                  <p className={`t-lede mt-3 max-w-md transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-55"}`}>{s.text}</p>
                  {/* on phones the photos sit inline with each year */}
                  {s.photos.length > 0 && (
                    <div className="mt-5 grid grid-cols-2 gap-3 md:hidden">
                      {s.photos.map((ph) => (
                        <div key={ph.src} className={`relative overflow-hidden rounded-2xl ${ph.wide ? "col-span-2 aspect-[16/10]" : s.photos.some((x) => x.wide) ? "col-span-2 aspect-square" : "aspect-[4/5]"}`}>
                          <Image src={ph.src} alt={ph.alt} fill sizes={ph.wide ? "85vw" : "45vw"} className="object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </div>

          {/* the end of the journey: the finished murti */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-120px" }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="on-night mt-24 grid overflow-hidden rounded-[2.4rem] bg-night text-ivory md:grid-cols-12"
          >
            <div className="flex flex-col justify-center gap-4 p-8 md:col-span-5 md:p-12">
              <p className="inline-flex w-fit items-center gap-2 rounded-full bg-gold px-3 py-1 text-sm font-bold text-ink">Completed 2025</p>
              <h4 className="font-display t-1">The Finished Murti</h4>
              <p className="text-ivory/75">Fifty feet of Bhagwan Shiva at Badrinaath Ashram, Spring Garden, on the Essequibo Coast of Guyana.</p>
              <a href={settings.guyana.url} target="_blank" rel="noreferrer" className="btn btn-gold mt-2 w-fit">Visit badrinaath.com</a>
            </div>
            <AutoCarousel photos={shivaFinished} label="Photos of the finished Shiva murti" className="min-h-[420px] md:col-span-7 md:min-h-[560px]" frameClassName="rounded-none" dark />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
