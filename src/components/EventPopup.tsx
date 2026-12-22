"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "@/components/ui/SiteImage";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import type { FeaturedPopup } from "@/content/whatsOn";

const KEY = "event-popup-seen";
// Shown once per visit. Nothing is remembered between visits: open the site again and it shows again.
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });

/**
 * The featured-event popup. It waits until the visitor has settled in (past the home hero, or a few
 * seconds on other pages), shows once, and stays away for a few days after it's closed.
 */
export default function EventPopup({ popup }: { popup: FeaturedPopup }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const path = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const version = popup.version ?? popup.title;

  useEffect(() => {
    const t = today();
    if ((popup.endsOn && popup.endsOn < t) || (popup.startsOn && popup.startsOn > t)) return;
    // ?popup on any address shows it straight away (handy for checking how it looks)
    const preview = new URLSearchParams(window.location.search).has("popup");
    if (!preview && sessionStorage.getItem(KEY) === version) return;
    let timer = 0;
    const show = () => {
      if (document.querySelector("[role=dialog]")) return void (timer = window.setTimeout(show, 4000));
      sessionStorage.setItem(KEY, version);
      setOpen(true);
    };
    const arm = () => {
      if (preview) {
        timer = window.setTimeout(show, 400);
        return;
      }
      if (path === "/") {
        // on the home page, wait for the opening flight to land
        const onScroll = () => {
          if (window.scrollY > window.innerHeight * 0.95) {
            window.removeEventListener("scroll", onScroll);
            window.clearTimeout(timer);
            timer = window.setTimeout(show, 1400);
          }
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        timer = window.setTimeout(() => {
          window.removeEventListener("scroll", onScroll);
          show();
        }, 12000);
        return () => window.removeEventListener("scroll", onScroll);
      }
      timer = window.setTimeout(show, 2500);
    };
    let off: (() => void) | undefined;
    const ready = (window as unknown as { __trivReady?: boolean }).__trivReady;
    const onReady = () => (off = arm());
    if (ready) onReady();
    else window.addEventListener("triveni:ready", onReady, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("triveni:ready", onReady);
      off?.();
    };
  }, [path, popup.endsOn, popup.startsOn, version]);

  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  if (!mounted) return null;
  const announce = popup.kind === "announcement";
  const external = /^https?:/.test(popup.cta.href);

  return createPortal(
    <AnimatePresence>
      {open && (
        // a small card that rises from the bottom; the page stays usable behind it
        <motion.div
          ref={panel}
          role="dialog"
          aria-labelledby="event-popup-title"
          initial={{ y: 140, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 140, opacity: 0 }}
          transition={{ type: "spring", stiffness: 230, damping: 26 }}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.7 }}
          onDragEnd={(_, i) => {
            if (i.offset.y > 60 || i.velocity.y > 500) close();
          }}
          className="fixed inset-x-3 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-[150] mx-auto max-w-[26rem] overflow-hidden rounded-[1.4rem] bg-ivory text-ink shadow-[0_24px_60px_-18px_rgba(7,24,36,.55)] ring-1 ring-ink/10 md:inset-x-auto md:bottom-8 md:left-8 md:mx-0"
        >
          <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-ganga via-gold to-leaf" aria-hidden />
          <div className="flex gap-4 p-4 pr-3">
            {popup.image ? (
              <a
                href={popup.cta.href || popup.image}
                {...(popup.cta.href && !external ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                className="relative h-[7.5rem] w-[5.5rem] shrink-0 overflow-hidden rounded-xl bg-night"
                aria-label={`${popup.title} flyer`}
              >
                <Image src={popup.image} alt="" fill sizes="88px" className="object-cover" />
              </a>
            ) : (
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold/25 text-terra-deep" aria-hidden>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1zM15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" />
                </svg>
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-2">
                <p className="flex-1 pt-0.5 text-xs font-bold text-terra-deep">{announce ? "A message from the mandir" : "Coming up at the mandir"}</p>
                <button
                  type="button"
                  onClick={close}
                  className="-mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink/60 transition-colors hover:bg-ink/10 hover:text-ink"
                  aria-label="Close"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
              <h2 id="event-popup-title" className="font-display mt-0.5 text-[1.3rem] leading-tight">
                {popup.title}
              </h2>
              {popup.when && <p className="mt-1 text-sm font-semibold text-ink/75">{popup.when}</p>}
              {popup.detail && <p className={`mt-1.5 whitespace-pre-line text-sm leading-snug text-ink/70 ${announce ? "line-clamp-4" : "line-clamp-2"}`}>{popup.detail}</p>}
              {!announce && popup.cta.label && popup.cta.href && (
                <a
                  href={popup.cta.href}
                  onClick={close}
                  className="mt-3 inline-flex items-center rounded-full bg-gold px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-gold-soft"
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {popup.cta.label}
                </a>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
