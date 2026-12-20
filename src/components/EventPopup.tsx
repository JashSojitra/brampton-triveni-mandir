"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "@/components/ui/SiteImage";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import type { FeaturedPopup } from "@/content/whatsOn";

const KEY = "event-popup-seen";
const QUIET_DAYS = 3;

function seenRecently(version: string) {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, number>;
    return Boolean(v[version] && Date.now() - v[version] < QUIET_DAYS * 864e5);
  } catch {
    return false;
  }
}
function markSeen(version: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ [version]: Date.now() }));
  } catch {}
}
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
    if (seenRecently(version) || sessionStorage.getItem(KEY) === version) return;
    let timer = 0;
    const show = () => {
      if (document.querySelector("[role=dialog]")) return void (timer = window.setTimeout(show, 4000));
      sessionStorage.setItem(KEY, version);
      setOpen(true);
    };
    const arm = () => {
      if (path === "/") {
        // on the home page, wait for the opening scene to finish
        const onScroll = () => {
          if (window.scrollY > window.innerHeight * 1.6) {
            window.removeEventListener("scroll", onScroll);
            window.clearTimeout(timer);
            timer = window.setTimeout(show, 600);
          }
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        timer = window.setTimeout(() => {
          window.removeEventListener("scroll", onScroll);
          show();
        }, 14000);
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

  const close = () => {
    markSeen(version);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    const prev = document.activeElement as HTMLElement | null;
    setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus({ focusVisible: false } as FocusOptions), 60);
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("a,button");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", k);
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", k);
      prev?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!mounted) return null;
  const wide = popup.w / popup.h > 1.15;
  const announce = popup.kind === "announcement";
  const external = /^https?:/.test(popup.cta.href);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[150] flex items-end justify-center bg-night/75 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
          data-lenis-prevent
        >
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-popup-title"
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 60, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={`relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-[1.8rem] bg-ivory text-ink shadow-[0_40px_90px_-30px_rgba(7,24,36,.8)] sm:rounded-[1.8rem] ${
              !popup.image ? "max-w-lg" : wide ? "max-w-2xl" : "max-w-3xl md:flex-row"
            }`}
          >
            {popup.image && (
              <div className={`relative shrink-0 bg-night ${wide ? "aspect-[16/9] w-full" : "h-[36svh] w-full md:h-auto md:w-[46%]"}`}>
                <Image src={popup.image} alt="" fill sizes="(min-width: 768px) 30vw, 100vw" className="scale-125 object-cover opacity-50 blur-2xl" aria-hidden />
                <motion.div className="absolute inset-0" initial={{ scale: 1.06 }} animate={{ scale: 1 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}>
                  <Image src={popup.image} alt={`${popup.title} flyer`} fill sizes="(min-width: 768px) 30vw, 100vw" className="object-contain" priority />
                </motion.div>
              </div>
            )}
            <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden p-7 sm:p-9">
              <svg className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 opacity-30" viewBox="0 0 100 100" aria-hidden>
                <path d="M0,30 C30,25 50,45 70,50" fill="none" stroke="#3e94b8" strokeWidth="2" />
                <path d="M40,0 C50,20 60,35 70,50" fill="none" stroke="#8ca43e" strokeWidth="2" />
                <path d="M100,25 C90,35 80,45 70,50" fill="none" stroke="#e6bc2e" strokeWidth="2" />
              </svg>
              <button
                type="button"
                onClick={close}
                className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-ink/5 transition-colors hover:bg-ink hover:text-ivory"
                aria-label="Close"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
              <p className="flex items-center gap-2 pr-12 text-sm font-semibold text-terra-deep">
                {announce ? (
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1zM15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" />
                  </svg>
                ) : (
                  <span className="h-2 w-2 animate-pulse rounded-full bg-gold" aria-hidden />
                )}
                {announce ? "A message from the mandir" : "Coming up at the mandir"}
              </p>
              <h2 id="event-popup-title" className="font-display t-2 mt-3 pr-6">
                {popup.title}
              </h2>
              {popup.when && (
                <p className="mt-3 flex items-start gap-2 font-semibold">
                  <svg viewBox="0 0 24 24" className="mt-1 h-4 w-4 shrink-0 text-terra" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M3 10h18M8 3v4M16 3v4" />
                  </svg>
                  {popup.when}
                </p>
              )}
              {popup.detail && <p className={`mt-4 whitespace-pre-line ${announce ? "text-ink/85" : "text-ink/75"}`}>{popup.detail}</p>}
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
                {!announce && popup.cta.label && popup.cta.href && (
                  <a
                    href={popup.cta.href}
                    data-autofocus
                    onClick={() => markSeen(version)}
                    className="btn btn-gold"
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {popup.cta.label}
                  </a>
                )}
                {announce || !popup.cta.href ? (
                  <button type="button" onClick={close} data-autofocus className="btn btn-ink">
                    Got it
                  </button>
                ) : (
                  <button type="button" onClick={close} className="btn !px-4 text-ink/70 hover:text-ink">
                    Maybe later
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
