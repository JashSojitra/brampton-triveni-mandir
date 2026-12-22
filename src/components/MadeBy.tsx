"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import Image from "@/components/ui/SiteImage";
import { settings } from "@/content/site";

const dev = settings.developer;

/**
 * The website credit, bottom-left on every screen: a small pill with a photo and "Made by Jash".
 * Tapping it opens a little card with a short bio and a link to LinkedIn.
 */
export default function MadeBy() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const [overHero, setOverHero] = useState(true);
  // the home hero has its own text in that corner, so wait until it's scrolled past
  useEffect(() => {
    const check = () => setOverHero(window.scrollY < window.innerHeight * 1.5);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  // the footer carries the same credit, so step aside once it's on screen
  const [footer, setFooter] = useState(false);
  useEffect(() => {
    const el = document.querySelector("footer");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setFooter(e.isIntersecting), { rootMargin: "0px 0px -80px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [pathname]);
  const hidden = (pathname === "/" && overHero) || footer;

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (hidden) setOpen(false);
  }, [hidden]);
  // close when tapping elsewhere or pressing Escape
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  const first = dev.name.split(" ")[0];

  return (
    <motion.div
      ref={box}
      data-chrome
      initial={false}
      animate={hidden ? { opacity: 0, y: 12, pointerEvents: "none" } : { opacity: 1, y: 0, pointerEvents: "auto" }}
      className="fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] left-3 z-40 md:bottom-8 md:left-8"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            id="made-by-card"
            role="dialog"
            aria-label={`About ${dev.name}`}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="absolute bottom-[calc(100%+0.6rem)] left-0 w-[min(19rem,calc(100vw-1.5rem))] origin-bottom-left overflow-hidden rounded-[1.4rem] bg-night text-ivory shadow-[0_24px_60px_-16px_rgba(7,24,36,.7)] ring-1 ring-ivory/10"
          >
            <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-ganga via-gold to-leaf" aria-hidden />
            <div className="p-5">
              <div className="flex items-center gap-3.5">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-gold/70">
                  <Image src={dev.photo} alt={dev.name} fill sizes="56px" className="object-cover" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gold-soft">Designed and built by</p>
                  <p className="font-display text-xl leading-tight">{dev.name}</p>
                </div>
              </div>
              <p className="mt-3 text-sm font-semibold text-ivory/90">{dev.role}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ivory/70">{dev.bio}</p>
              <a
                href={dev.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gold px-4 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-gold-soft"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
                  <path d="M4.98 3.5a2.5 2.5 0 11-.01 5 2.5 2.5 0 01.01-5zM3 9h4v12H3zM9.5 9h3.8v1.7h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.5c0-1.31-.02-3-1.83-3-1.83 0-2.11 1.43-2.11 2.9V21h-4z" />
                </svg>
                Connect on LinkedIn
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="made-by-card"
        className={`group flex items-center gap-2 rounded-full py-1 pl-1 pr-3.5 text-[0.8rem] font-semibold shadow-[0_8px_24px_-10px_rgba(12,36,51,.45)] ring-1 transition-colors md:text-sm ${
          open ? "bg-ink text-ivory ring-ink" : "bg-ivory/95 text-ink/80 ring-ink/10 hover:bg-ink hover:text-ivory"
        }`}
      >
        <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full ring-1 ring-ink/10 md:h-8 md:w-8">
          <Image src={dev.photo} alt="" fill sizes="32px" className="object-cover" />
        </span>
        Made by {first}
      </button>
    </motion.div>
  );
}
