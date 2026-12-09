"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import SectionHead from "../ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import ArchPhoto from "../ui/ArchPhoto";
import { classes, settings } from "@/content/site";

const all = classes.flatMap((g) => g.items.map((name) => ({ name, group: g.group })));

export default function Learn() {
  const [filter, setFilter] = useState<string>("All");
  const shown = filter === "All" ? all : all.filter((c) => c.group === filter);

  return (
    <section aria-labelledby="learn" className="bg-ivory py-28 md:py-36">
      <div className={`${wrapCls} grid gap-16 md:grid-cols-12`}>
        <div className="md:col-span-7">
          <SectionHead
            id="learn"
            deva="त्रिवेणी विद्या"
            title="Triveni Vidya, our school of the arts"
            lede="More than 450 students learn music, dance, language and dharma at the mandir every year, from first-time children to grown-ups picking up the harmonium."
          />

          <LayoutGroup>
            <div role="group" aria-label="Filter classes" className="mt-10 flex flex-wrap gap-2">
              {["All", ...classes.map((c) => c.group)].map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={filter === g}
                  onClick={() => setFilter(g)}
                  className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors ${filter === g ? "text-ivory" : "text-ink/75 hover:text-ink"}`}
                >
                  {filter === g && <motion.span layoutId="pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className="relative">{g}</span>
                </button>
              ))}
            </div>

            <motion.ul layout className="mt-8 grid gap-3 sm:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {shown.map((c) => (
                  <motion.li
                    layout
                    key={c.name}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="flex items-center justify-between rounded-2xl bg-sand px-5 py-4"
                  >
                    <span className="font-display text-xl">{c.name}</span>
                    <span className="text-sm text-ink/55">{c.group}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          </LayoutGroup>

          <p className="mt-8 text-ink/75">
            Class times, teachers and fees are shared by the office.{" "}
            <a href={`mailto:${settings.email}?subject=Triveni%20Vidya%20classes`} className="link-underline font-semibold text-terra-deep">
              Email about classes
            </a>
          </p>
        </div>
        <div className="relative md:col-span-5">
          <ArchPhoto src="/img/dancers-murtis.webp" alt="Triveni Vidya dance students in costume in front of the murtis" className="aspect-[3/4] w-full" />
          <ArchPhoto src="/img/music-night.webp" alt="Students performing bhajans with harmonium on stage" className="absolute -bottom-10 -left-8 hidden aspect-[3/4] w-[46%] ring-8 ring-ivory md:block" />
        </div>
      </div>
    </section>
  );
}
