"use client";

import { useCallback, useEffect, useRef, useState, Fragment } from "react";
import { createPortal } from "react-dom";
import Image from "@/components/ui/SiteImage";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import Deva from "./ui/Deva";
import { wrapCls } from "@/lib/ui";
import * as bundled from "@/content/whatsOn";
import type { WhatsOnItem } from "@/content/whatsOn";
import { settings } from "@/content/site";

// Frames never get wider or taller than these ratios; anything beyond sits on a blurred copy of itself.
const MAX_RATIO = 1.9;
const MIN_RATIO = 0.62;

function frameRatio(it: WhatsOnItem) {
  return Math.min(MAX_RATIO, Math.max(MIN_RATIO, it.w / it.h));
}

function Card({ it, i, onOpen }: { it: WhatsOnItem; i: number; onOpen: () => void }) {
  const r = frameRatio(it);
  const fits = Math.abs(r - it.w / it.h) < 0.01;
  return (
    <motion.li
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: Math.min(i, 5) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="shrink-0 snap-start"
      style={{ width: `calc(var(--row-h) * ${r})` }}
    >
      <button type="button" onClick={onOpen} className="group block w-full text-left" aria-label={`Open ${it.title}`}>
        <span className="relative block overflow-hidden rounded-[1.3rem] bg-sand shadow-[0_1px_0_rgba(59,42,34,.06)] ring-1 ring-ink/[0.06] transition-[transform,box-shadow] duration-500 ease-[var(--ease-river)] group-hover:-translate-y-1.5 group-hover:shadow-[0_22px_50px_-18px_rgba(12,36,51,.45)]" style={{ height: "var(--row-h)" }}>
          {!fits && <Image src={it.image} alt="" fill sizes="12px" className="scale-125 object-cover opacity-70" aria-hidden />}
          <Image
            src={it.image}
            alt=""
            fill
            sizes="(min-width: 768px) 30vw, 70vw"
            className={`transition-transform duration-[1.1s] ease-[var(--ease-river)] group-hover:scale-[1.04] ${fits ? "object-cover" : "object-contain"}`}
          />
          {it.tag && <span className="absolute left-3 top-3 rounded-full bg-ivory/95 px-2.5 py-1 text-sm font-bold text-ink shadow-[0_2px_8px_-2px_rgba(12,36,51,.35)]">{it.tag}</span>}
          <span className="absolute bottom-3 right-3 grid h-9 w-9 translate-y-2 place-items-center rounded-full bg-ink text-ivory opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100" aria-hidden>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M15 4h5v5M20 4l-7 7M9 20H4v-5M4 20l7-7" />
            </svg>
          </span>
        </span>
        <span className="mt-3 block px-0.5">
          {it.when && <span className="block text-sm font-bold text-terra-deep">{it.when}</span>}
          <span className="font-display mt-0.5 block text-lg font-extrabold leading-snug tracking-[-0.01em] group-hover:underline group-hover:decoration-gold group-hover:decoration-2 group-hover:underline-offset-4">{it.title}</span>
        </span>
      </button>
    </motion.li>
  );
}

function Row({ id, title, hint, items, more, solo = false, onOpen }: { id: string; title: string; hint: string; items: WhatsOnItem[]; more?: { label: string; href: string }; solo?: boolean; onOpen: (i: number) => void }) {
  const track = useRef<HTMLUListElement>(null);
  const { scrollXProgress } = useScroll({ container: track });
  const progress = useSpring(scrollXProgress, { stiffness: 200, damping: 30 });
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current!;
    const on = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    on();
    el.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      el.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  const page = (d: number) => track.current!.scrollBy({ left: d * track.current!.clientWidth * 0.75, behavior: "smooth" });

  return (
    <div className="mt-14 first:mt-10" role="region" aria-labelledby={`${id}-title`}>
      <div className={`${wrapCls} flex flex-wrap items-end justify-between gap-4`}>
        <div>
          {/* on its own the strip sits under the section heading, so its title is only for screen readers */}
          <h3 id={`${id}-title`} className={solo ? "sr-only" : "font-display t-2 flex items-center gap-3"}>
            {title}
            <span className="rounded-full bg-ink px-2.5 py-0.5 font-sans text-sm font-bold tracking-normal text-ivory">{items.length}</span>
          </h3>
          <p className="mt-1 text-sm text-ink/60">{hint}</p>
        </div>
        <div className="flex items-center gap-2">
          {more && (
            <Link href={more.href} className="mr-1 text-sm font-bold text-terra-deep">
              <span className="link-underline">{more.label}</span>
            </Link>
          )}
          {[-1, 1].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => page(d)}
              disabled={d < 0 ? edge.start : edge.end}
              aria-label={`${d < 0 ? "Previous" : "Next"} ${title.toLowerCase()}`}
              className="grid h-11 w-11 place-items-center rounded-full bg-ink text-ivory transition-all hover:bg-terra-deep active:scale-90 disabled:bg-ink/10 disabled:text-ink/35"
            >
              <svg viewBox="0 0 24 24" className={`h-5 w-5 ${d < 0 ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <ul
        ref={track}
        data-lenis-prevent-horizontal
        className="mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain md:snap-proximity scroll-pl-12 pb-3 pl-12 pr-5 [--row-h:290px] [scrollbar-width:none] md:scroll-pl-[max(6rem,calc((100vw-88rem)/2+6rem))] md:pl-[max(6rem,calc((100vw-88rem)/2+6rem))] md:[--row-h:360px] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((it, i) => (
          <Card key={it.title} it={it} i={i} onOpen={() => onOpen(i)} />
        ))}
        <li className="w-4 shrink-0" aria-hidden />
      </ul>
      <div className={`${wrapCls} mt-3`}>
        <div className="h-[3px] overflow-hidden rounded-full bg-ink/[0.08]">
          <motion.div className="h-full origin-left rounded-full bg-gradient-to-r from-ganga via-gold to-leaf" style={{ scaleX: progress }} />
        </div>
      </div>
    </div>
  );
}

function Viewer({ items, index, onClose, onMove }: { items: WhatsOnItem[]; index: number; onClose: () => void; onMove: (d: number) => void }) {
  const it = items[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onMove(1);
      if (e.key === "ArrowLeft") onMove(-1);
    };
    window.addEventListener("keydown", k);
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      lenis?.start();
      document.body.style.overflow = "";
    };
  }, [onClose, onMove]);

  const external = it.action && /^(https?:|mailto:|tel:)/.test(it.action.href);
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={it.title}
      className="fixed inset-0 z-[160] flex items-end justify-center bg-night/80 backdrop-blur-md md:items-center md:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 60, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="grid max-h-[92svh] w-full max-w-5xl overflow-hidden rounded-t-[1.8rem] bg-ivory md:grid-cols-[1.25fr_1fr] md:rounded-[1.8rem]"
      >
        <div className="relative min-h-[46svh] overflow-hidden bg-night md:min-h-[70svh]">
          {/* crossfade: the next flyer fades in over the current one, so the dark background never flashes */}
          <AnimatePresence initial={false}>
            <motion.div
              key={it.image}
              className="absolute inset-0"
              initial={{ opacity: 0, zIndex: 1 }}
              animate={{ opacity: 1, zIndex: 1 }}
              exit={{ opacity: 1, zIndex: 0, transition: { duration: 0.3 } }}
              transition={{ duration: 0.3 }}
            >
              <Image src={it.image} alt="" fill sizes="12px" className="scale-125 object-cover opacity-40 blur-xl" aria-hidden />
              <Image src={it.image} alt={it.title} fill sizes="(min-width: 768px) 55vw, 100vw" className="object-contain p-3 md:p-6" />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex flex-col gap-5 overflow-y-auto p-6 md:p-9">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-ink/50">
              {index + 1} of {items.length}
            </span>
            <button ref={closeRef} type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-sand transition-colors hover:bg-gold" aria-label="Close">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <div>
            {it.tag && <span className="inline-flex rounded-full bg-gold px-2.5 py-1 text-xs font-bold">{it.tag}</span>}
            <h3 className="font-display t-2 mt-3">{it.title}</h3>
            {it.when && <p className="mt-2 font-bold text-terra-deep">{it.when}</p>}
            {it.detail && <p className="mt-4 text-ink/75">{it.detail}</p>}
          </div>
          {/sundarkand/i.test(it.title) && /pdf|read along/i.test(`${it.title} ${it.tag ?? ""}`) && (
            <div className="flex flex-wrap gap-2">
              {settings.sundarkandPdfs.map((p) => (
                <a key={p.lang} href={p.href} target="_blank" rel="noreferrer" className="btn btn-gold">
                  {p.label}
                </a>
              ))}
            </div>
          )}
          {it.action &&
            (external ? (
              <div>
                <a href={it.action.href} target={it.action.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="btn btn-ink w-fit">
                  {it.action.label}
                </a>
                {it.action.href === settings.classForm && (
                  <p className="mt-3 text-sm text-ink/65">
                    Questions? <a href={settings.phoneHref} className="link-underline font-semibold text-ink">Call {settings.phone}</a> or{" "}
                    <a href={`mailto:${settings.email}?subject=${encodeURIComponent(`Question about ${it.title}`)}`} className="link-underline font-semibold text-ink">email the office</a>
                  </p>
                )}
              </div>
            ) : (
              <Link href={it.action.href} onClick={onClose} className="btn btn-ink w-fit">
                {it.action.label}
              </Link>
            ))}
          <div className="mt-auto flex gap-2 pt-2">
            <button type="button" onClick={() => onMove(-1)} className="btn bg-sand text-ink hover:bg-gold-soft">
              Previous
            </button>
            <button type="button" onClick={() => onMove(1)} className="btn bg-sand text-ink hover:bg-gold-soft">
              Next
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** Upcoming events, classes and announcements: three strips, the reason most people visit the site. */
export default function WhatsOn({
  id = "whats-on",
  className = "",
  only,
  heading = "What's On at Triveni",
  data,
  between,
}: {
  /** shown between the events strip and the classes strip */
  between?: React.ReactNode;
  /** live content from the admin dashboard; the bundled content when the database isn't connected */
  data?: { events: WhatsOnItem[]; announcements: WhatsOnItem[]; classes: WhatsOnItem[] };
  id?: string;
  className?: string;
  /** show a single strip, e.g. just the events on the Events page */
  only?: "events" | "classes";
  heading?: string;
}) {
  const { events, announcements, classes: rawClasses } = data ?? bundled;
  const classes = rawClasses.map(bundled.withClassForm);
  const allRows = [
    {
      id: `${id}-events`,
      title: "Events and announcements",
      hint: "What's coming up, and news from the mandir",
      items: [...events, ...announcements.map((a) => ({ ...a, tag: a.tag ?? "Notice" }))],
      more: { label: "All events", href: "/events" },
    },
    {
      id: `${id}-classes`,
      title: "Ongoing classes",
      hint: "A quick look at what Triveni Vidya teaches",
      items: classes,
      more: { label: "Explore all classes", href: "/learn" },
    },
  ];
  // a single strip on its own page doesn't link back to that page
  const rows = only ? allRows.filter((r) => r.id.endsWith(only)).map((r) => ({ ...r, more: undefined })) : allRows;
  const [open, setOpen] = useState<{ row: number; i: number } | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const close = useCallback(() => setOpen(null), []);
  const move = useCallback(
    (d: number) => setOpen((o) => (o ? { row: o.row, i: (o.i + d + rows[o.row].items.length) % rows[o.row].items.length } : o)),
    // rows are static
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return (
    <section id={id} aria-labelledby={`${id}-head`} className={`scroll-mt-20 overflow-hidden bg-ivory pb-20 pt-12 md:pb-28 md:pt-16 ${className}`}>
      <div className={wrapCls}>
        <div data-sangam>
          <Deva hi="आगामी" />
        </div>
        <h2 id={`${id}-head`} className="font-display t-1 mt-2 max-w-[16ch]">
          {heading}
        </h2>
      </div>
      {rows.map((r, ri) => (
        <Fragment key={r.id}>
          <Row id={r.id} title={r.title} hint={r.hint} items={r.items} more={r.more} solo={!!only} onOpen={(i) => setOpen({ row: ri, i })} />
          {ri === 0 && between && <div className="my-12 md:my-16">{between}</div>}
        </Fragment>
      ))}
      {mounted &&
        createPortal(<AnimatePresence>{open && <Viewer items={rows[open.row].items} index={open.i} onClose={close} onMove={move} />}</AnimatePresence>, document.body)}
    </section>
  );
}
