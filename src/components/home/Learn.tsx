"use client";

import { useState } from "react";
import Image from "@/components/ui/SiteImage";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import SectionHead from "../ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import { classes as groups, settings } from "@/content/site";
import { classes as bundledClasses, withClassForm, type WhatsOnItem } from "@/content/whatsOn";


// Classes the school teaches that don't have a current flyer, so the list stays complete without repeating a card.
// Each flyer covers the listed names on the right.
const COVERED: Record<string, string[]> = {
  "Baal Shiksha": ["Bal Shiksha"],
  Kathak: ["Kathak"],
  English: ["English"],
  Sanskrit: ["Sanskrit"],
  Meditation: ["Yoga and meditation"],
  Violin: ["Violin"],
  Guitar: ["Guitar"],
  Sitar: ["Sitar"],
  "Coding and robotics": ["STEAM"],
};

function ClassCard({ c }: { c: WhatsOnItem }) {
  const ratio = Math.min(1.25, Math.max(0.72, c.w / c.h));
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.6rem] bg-white shadow-[0_18px_40px_-28px_rgba(12,36,51,.55)] ring-1 ring-ink/5">
      <div className="relative overflow-hidden bg-night" style={{ aspectRatio: String(ratio) }}>
        <Image src={c.image} alt="" fill sizes="12px" className="scale-125 object-cover opacity-40" aria-hidden />
        <Image src={c.image} alt={`${c.title} flyer`} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw" className="object-contain transition-transform duration-700 ease-[var(--ease-river)] group-hover:scale-[1.03]" />
        {c.tag && <span className="absolute left-3 top-3 rounded-full bg-ivory/95 px-3 py-1 text-xs font-bold text-ink">{c.tag}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <h3 className="font-display text-2xl font-extrabold leading-tight">{c.title}</h3>
        {c.when && (
          <p className="mt-2 flex items-start gap-2 font-semibold text-terra-deep">
            <svg viewBox="0 0 24 24" className="mt-[3px] h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            {c.when}
          </p>
        )}
        {c.detail && <p className="mt-2 text-base text-ink/70">{c.detail}</p>}
        {c.action && (
          <div className="mt-auto pt-5">
            <a href={c.action.href} {...(c.action.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} className="btn btn-gold">
              {c.action.label}
            </a>
            <p className="mt-3 text-sm text-ink/65">
              Questions? <a href={settings.phoneHref} className="link-underline font-semibold text-ink">Call {settings.phone}</a> or{" "}
              <a href={`mailto:${settings.email}?subject=${encodeURIComponent(`Question about ${c.title}`)}`} className="link-underline font-semibold text-ink">email the office</a>
            </p>
          </div>
        )}
      </div>
    </article>
  );
}

/** Triveni Vidya: every current class with its real schedule and how to register. */
export default function Learn({ classes: raw = bundledClasses }: { classes?: WhatsOnItem[] }) {
  const classes = raw.map(withClassForm);
  const TAGS = ["All", ...Array.from(new Set(classes.map((c) => c.tag).filter(Boolean)))] as string[];
  const covered = new Set(Object.entries(COVERED).flatMap(([flyer, names]) => (classes.some((c) => c.title.includes(flyer)) ? names : [])));
  const alsoTaught = groups.flatMap((g) => g.items).filter((n) => !covered.has(n));
  const [filter, setFilter] = useState("All");
  const shown = filter === "All" ? classes : classes.filter((c) => c.tag === filter);

  return (
    <section aria-labelledby="learn" className="bg-ivory py-20 md:py-28">
      <div className={wrapCls}>
        <SectionHead
          id="learn"
          deva="कक्षाएँ"
          title="This Season's Classes"
          lede="Times and teachers for every class running now. Register online with the class form; most classes begin once enough students sign up, so register early. The office shares fees when you register."
        />

        <LayoutGroup>
          <div role="group" aria-label="Filter classes" className="mt-10 flex flex-wrap gap-2">
            {TAGS.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={filter === g}
                onClick={() => setFilter(g)}
                className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors ${filter === g ? "text-ivory" : "bg-sand text-ink/75 hover:text-ink"}`}
              >
                {filter === g && <motion.span layoutId="learn-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span className="relative">{g}</span>
              </button>
            ))}
          </div>

          <motion.ul layout className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {shown.map((c) => (
                <motion.li
                  layout
                  key={c.title}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ClassCard c={c} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>

        {alsoTaught.length > 0 && (
          <div className="mt-14 rounded-[1.6rem] bg-sand p-6 md:flex md:items-center md:justify-between md:gap-8 md:p-8">
            <div>
              <p className="font-display text-xl font-extrabold">Also taught at Triveni Vidya</p>
              <p className="mt-2 text-ink/70">{alsoTaught.join(", ")}. Register online to join the next intake, or ask the office.</p>
            </div>
            <div className="mt-5 flex shrink-0 flex-wrap gap-3 md:mt-0">
              <a href={settings.classForm} target="_blank" rel="noreferrer" className="btn btn-gold">Register online</a>
              <a href={`mailto:${settings.email}?subject=Triveni%20Vidya%20classes`} className="btn btn-ink">Email the office</a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
