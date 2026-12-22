"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "@/components/ui/SiteImage";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import type { FeaturedPopup } from "@/content/whatsOn";

const KEY = "event-popup-seen";
const QUIET_DAYS = 2;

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
  const dragger = useDragControls();
  const startDrag = (e: React.PointerEvent) => {
    if (window.matchMedia("(max-width: 639px)").matches) dragger.start(e);
  };
  const version = popup.version ?? popup.title;

  useEffect(() => {
    const t = today();
    if ((popup.endsOn && popup.endsOn < t) || (popup.startsOn && popup.startsOn > t)) return;
    // ?popup on any address shows it straight away (handy for checking how it looks)
    const preview = new URLSearchParams(window.location.search).has("popup");
    if (!preview && (seenRecently(version) || sessionStorage.getItem(KEY) === version)) return;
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

  const flyerTall = popup.image ? popup.h / popup.w : 0;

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
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
            // phones: drag the sheet down to close it
            drag="y"
            dragControls={dragger}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => {
              if (i.offset.y > 110 || i.velocity.y > 600) close();
            }}
            className={`relative flex max-h-[90svh] w-full flex-col overflow-hidden rounded-t-[1.8rem] bg-ivory text-ink shadow-[0_40px_90px_-30px_rgba(7,24,36,.8)] sm:max-h-[88vh] sm:rounded-[1.8rem] ${
              !popup.image ? "sm:max-w-lg" : wide ? "sm:max-w-2xl" : "sm:max-w-3xl md:flex-row"
            }`}
          >
            {/* grab handle (phones) */}
            <div onPointerDown={startDrag} className="absolute inset-x-0 top-0 z-10 h-7 touch-none sm:hidden" aria-hidden>
              <div className="mx-auto mt-2 h-1.5 w-11 rounded-full bg-ivory/70 shadow" />
            </div>
            <button
              type="button"
              onClick={close}
              className="absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full bg-night/55 text-ivory transition-colors hover:bg-ink"
              aria-label="Close"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>

            {popup.image && (
              <div
                onPointerDown={startDrag}
                className={`relative w-full shrink-0 touch-none bg-night sm:touch-auto ${wide ? "aspect-[16/9]" : "md:h-auto md:w-[46%]"}`}
                style={wide ? undefined : { height: `min(52svh, ${Math.round(flyerTall * 100)}vw)` }}
              >
                <Image src={popup.image} alt="" fill sizes="12px" className="scale-125 object-cover opacity-50" aria-hidden />
                <Image src={popup.image} alt={`${popup.title} flyer`} fill sizes="(min-width: 768px) 30vw, 100vw" className="object-contain" priority />
              </div>
            )}

            <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden px-6 pb-4 pt-5 sm:p-9">
              {!popup.image && <div className="h-6 sm:hidden" aria-hidden />}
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
              <h2 id="event-popup-title" className="font-display mt-2 text-[1.7rem] leading-tight sm:t-2 sm:mt-3">
                {popup.title}
              </h2>
              {popup.when && (
                <p className="mt-3 inline-flex w-fit items-start gap-2 rounded-xl bg-sand px-3 py-2 text-[0.95rem] font-semibold">
                  <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-terra" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M3 10h18M8 3v4M16 3v4" />
                  </svg>
                  {popup.when}
                </p>
              )}
              {popup.detail && <p className={`mt-3 whitespace-pre-line text-[0.98rem] leading-relaxed ${announce ? "text-ink/85" : "text-ink/75"}`}>{popup.detail}</p>}
            </div>

            {/* actions stay in reach of the thumb, above the home bar */}
            <div className="flex shrink-0 flex-col gap-2 border-t border-ink/10 bg-ivory px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:flex-row sm:items-center sm:border-0 sm:px-9 sm:pb-9 sm:pt-0">
              {!announce && popup.cta.label && popup.cta.href && (
                <a
                  href={popup.cta.href}
                  data-autofocus
                  onClick={() => markSeen(version)}
                  className="btn btn-gold w-full justify-center sm:w-auto"
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {popup.cta.label}
                </a>
              )}
              {announce || !popup.cta.href ? (
                <button type="button" onClick={close} data-autofocus className="btn btn-ink w-full justify-center sm:w-auto">
                  Got it
                </button>
              ) : (
                <button type="button" onClick={close} className="btn w-full justify-center !py-2.5 text-ink/70 hover:text-ink sm:w-auto">
                  Maybe later
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
