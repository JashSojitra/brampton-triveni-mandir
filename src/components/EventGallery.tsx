"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import type { GalleryEvent } from "@/lib/facebook";

const fmt = new Intl.DateTimeFormat("en-CA", { month: "long", day: "numeric", year: "numeric", timeZone: "America/Toronto" });
const yearOf = (d?: string) => (d ? d.slice(0, 4) : "");
const SHOWN = 8;

export default function EventGallery({ events }: { events: GalleryEvent[] }) {
  const years = useMemo(() => [...new Set(events.map((e) => yearOf(e.date)).filter(Boolean))], [events]);
  const [year, setYear] = useState<string>("all");
  const [open, setOpen] = useState<{ ev: number; i: number } | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const list = year === "all" ? events : events.filter((e) => yearOf(e.date) === year);
  const cur = open ? list[open.ev] : null;

  useEffect(() => {
    if (!open || !cur) return;
    const n = cur.photos.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen({ ev: open.ev, i: (open.i + 1) % n });
      if (e.key === "ArrowLeft") setOpen({ ev: open.ev, i: (open.i - 1 + n) % n });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, cur]);

  return (
    <>
      {years.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by year">
          {["all", ...years].map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={year === y}
              onClick={() => setYear(y)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors ${year === y ? "bg-ink text-ivory ring-ink" : "text-ink/80 ring-ink/20 hover:ring-ink/50"}`}
            >
              {y === "all" ? "All years" : y}
            </button>
          ))}
        </div>
      )}

      <div className="mt-12 space-y-20">
        {list.map((ev, evIdx) => {
          const more = expanded[ev.id];
          const shown = more ? ev.photos : ev.photos.slice(0, SHOWN);
          const external = ev.link?.startsWith("http");
          return (
            <section key={ev.id} aria-labelledby={`ev-${ev.id}`}>
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-ink/12 pb-4">
                <div>
                  <h2 id={`ev-${ev.id}`} className="font-display text-3xl leading-tight md:text-4xl">{ev.title}</h2>
                  <p className="mt-1 text-ink/65">
                    {ev.date && <time dateTime={ev.date}>{fmt.format(new Date(ev.date.length === 10 ? `${ev.date}T12:00:00` : ev.date))}</time>}
                    {ev.date && " · "}
                    {ev.count ?? ev.photos.length} photos
                  </p>
                </div>
                {ev.link &&
                  (external ? (
                    <a href={ev.link} target="_blank" rel="noreferrer" className="link-underline font-semibold">{ev.linkLabel ?? "See more"}</a>
                  ) : (
                    <Link href={ev.link} className="link-underline font-semibold">{ev.linkLabel ?? "See more"}</Link>
                  ))}
              </div>
              <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                {shown.map((p, i) => (
                  <li key={p.src + i} className={i === 0 && !more ? "col-span-2 row-span-2" : ""}>
                    <button
                      type="button"
                      onClick={() => setOpen({ ev: evIdx, i })}
                      className="group relative block aspect-square w-full overflow-hidden rounded-[1.2rem] bg-sand"
                      aria-label={`Open photo ${i + 1} from ${ev.title}`}
                    >
                      <img src={p.src} alt={p.caption ?? ""} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.1s] ease-[var(--ease-river)] group-hover:scale-[1.06]" />
                    </button>
                  </li>
                ))}
              </ul>
              {ev.photos.length > SHOWN && (
                <button type="button" onClick={() => setExpanded((x) => ({ ...x, [ev.id]: !more }))} className="btn btn-ink mt-6 !py-2.5">
                  {more ? "Show fewer" : `Show all ${ev.photos.length} photos`}
                </button>
              )}
            </section>
          );
        })}
      </div>

      <AnimatePresence>
        {open && cur && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Photos from ${cur.title}`}
            className="fixed inset-0 z-[60] grid place-items-center bg-night/92 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <p className="absolute inset-x-0 top-6 px-6 text-center font-display text-xl text-ivory">
              {cur.title} <span className="text-ivory/60">· {open.i + 1} of {cur.photos.length}</span>
            </p>
            <img src={cur.photos[open.i].src} alt={cur.photos[open.i].caption ?? ""} className="max-h-[78svh] max-w-full rounded-xl object-contain" onClick={(e) => e.stopPropagation()} />
            <div className="absolute inset-x-0 bottom-6 flex flex-wrap items-center justify-center gap-3 text-ivory" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="btn btn-ghost-light !py-2" onClick={() => setOpen({ ev: open.ev, i: (open.i - 1 + cur.photos.length) % cur.photos.length })}>Previous</button>
              <button type="button" className="btn btn-ghost-light !py-2" onClick={() => setOpen({ ev: open.ev, i: (open.i + 1) % cur.photos.length })}>Next</button>
              <button type="button" className="btn btn-gold !py-2" onClick={() => setOpen(null)}>Close</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
