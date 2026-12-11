"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import NewsletterForm from "./NewsletterForm";

/** A button that opens the newsletter signup in a small dialog, right where the visitor is. */
export default function NewsletterDialog({ className = "btn btn-ghost-light", label = "Get the newsletter" }: { className?: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    setTimeout(() => panel.current?.querySelector<HTMLInputElement>("input[type=email]")?.focus(), 80);
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    const trigger = btn.current;
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", k);
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <button ref={btn} type="button" onClick={() => setOpen(true)} className={className} aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </svg>
        {label}
      </button>
      {mounted &&
        createPortal(
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[140] flex items-end justify-center bg-night/70 p-0 backdrop-blur-sm sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.div
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-labelledby="nl-dialog-title"
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 50, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 30, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="on-night relative w-full max-w-lg overflow-hidden rounded-t-[1.8rem] bg-night p-7 text-ivory sm:rounded-[1.8rem] sm:p-9"
            >
              <svg className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 opacity-40" viewBox="0 0 100 100" aria-hidden>
                <path d="M0,30 C30,25 50,45 70,50" fill="none" stroke="#3e94b8" strokeWidth="2" />
                <path d="M40,0 C50,20 60,35 70,50" fill="none" stroke="#8ca43e" strokeWidth="2" />
                <path d="M100,25 C90,35 80,45 70,50" fill="none" stroke="#e6bc2e" strokeWidth="2" />
              </svg>
              <button type="button" onClick={() => setOpen(false)} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/10 transition-colors hover:bg-gold hover:text-ink" aria-label="Close">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
              <h2 id="nl-dialog-title" className="font-display t-2 pr-10">
                The Triveni newsletter
              </h2>
              <p className="mt-2 text-ivory/70">Festival dates, program changes and mandir news, twice a month. Unsubscribe any time.</p>
              <div className="mt-6">
                <NewsletterForm compact />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
