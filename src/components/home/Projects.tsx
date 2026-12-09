"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion } from "motion/react";
import SectionHead from "../ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import ArchPhoto from "../ui/ArchPhoto";
import { shivaJourney } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function Trishul({ progress }: { progress: number }) {
  // the murti's trishul draws itself as the journey advances
  return (
    <svg viewBox="0 0 120 300" className="h-[42vh] max-h-[360px] w-auto" aria-hidden>
      <path
        d="M60 296 V70 M60 70 C60 40 60 30 60 8 M60 70 C30 70 22 50 22 22 M60 70 C90 70 98 50 98 22 M22 22 l-8 10 M22 22 l8 10 M98 22 l-8 10 M98 22 l8 10 M60 8 l-8 12 M60 8 l8 12 M44 120 h32"
        fill="none"
        stroke="#e6bc2e"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - progress}
        style={{ transition: "stroke-dashoffset .6s var(--ease-river)" }}
      />
    </svg>
  );
}

export default function Projects() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".journey-step").forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(i),
        });
      });
    },
    { scope: ref },
  );


  return (
    <section aria-labelledby="projects" className="bg-ivory pb-28 pt-10 md:pb-40">
      <div className={wrapCls}>
        <SectionHead
          id="projects"
          deva="सेवा परियोजनाएँ"
          title="What we have built together"
          lede="Two projects the Triveni family carried from an idea to a finished offering."
        />

        {/* Saundaryam */}
        <div className="mt-20 grid items-center gap-12 md:grid-cols-12">
          <div className="grid grid-cols-2 gap-4 md:col-span-6">
            <ArchPhoto src="/img/aarti-murtis.webp" alt="Aarti before the murtis in the redesigned mandir" className="aspect-[3/4] w-full" />
            <ArchPhoto src="/img/dancers-murtis.webp" alt="The new gold and white interior of the mandir" className="mt-16 aspect-[3/4] w-full" />
          </div>
          <div className="md:col-span-5 md:col-start-8">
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
        <div ref={ref} className="mt-32 grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="md:sticky md:top-28">
              <h3 className="font-display t-2">The 50 ft Bhagwan Shiva murti, Guyana</h3>
              <p className="mt-3 max-w-md text-ink/75">
                Conceived by Pandit Munesh Dhanrajh for Badrinaath Ashram on the Essequibo Coast, and described as the largest Shiva murti in South America.
              </p>
              <div className="mt-8 hidden items-end gap-8 md:flex">
                <Trishul progress={(active + 1) / shivaJourney.length} />
                <div className="relative h-[1em] overflow-hidden font-display text-[clamp(4rem,9vw,8rem)] font-[900] leading-none tracking-[-0.04em] text-terra-deep" aria-live="polite">
                  <motion.div animate={{ y: `${-active}em` }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
                    {shivaJourney.map((s) => (
                      <span key={s.year} className="block h-[1em]">{s.year}</span>
                    ))}
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
          <ol className="relative md:col-span-6 md:col-start-7">
            <span className="absolute bottom-4 left-[7px] top-4 w-[2px] bg-ink/10" aria-hidden />
            {shivaJourney.map((s, i) => (
              <li key={s.year} className="journey-step relative pb-[22vh] pl-10 last:pb-0 md:pb-[30vh]">
                <span className={`absolute left-0 top-2 h-4 w-4 rounded-full border-2 transition-colors duration-500 ${i <= active ? "border-gold bg-gold" : "border-ink/25 bg-ivory"}`} aria-hidden />
                <p className={`font-display text-3xl transition-colors duration-500 ${i === active ? "text-terra-deep" : "text-ink/40"}`}>{s.year}</p>
                <p className={`t-lede mt-2 max-w-md transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-50"}`}>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
