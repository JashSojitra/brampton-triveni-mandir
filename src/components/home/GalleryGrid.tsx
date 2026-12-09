"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { GalleryPhoto } from "@/lib/facebook";

export default function GalleryGrid({ photos }: { photos: GalleryPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % photos.length));
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o - 1 + photos.length) % photos.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, photos.length]);

  return (
    <>
      <ul className="mt-14 columns-2 gap-4 md:columns-3 [&>li]:mb-4">
        {photos.map((p, i) => (
          <li key={p.src} className="break-inside-avoid">
            <button type="button" onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-[1.2rem] bg-sand" aria-label={p.caption ? `Open photo: ${p.caption}` : `Open photo ${i + 1}`}>
              <motion.img
                layoutId={`photo-${i}`}
                src={p.src}
                alt={p.caption ?? ""}
                loading="lazy"
                className="block w-full transition-transform duration-[1.1s] ease-[var(--ease-river)] group-hover:scale-[1.06]"
              />
              {p.caption && (
                <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-night/85 to-transparent p-4 pt-10 text-left text-sm text-ivory transition-transform duration-500 group-hover:translate-y-0">
                  {p.caption}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Photo viewer"
            className="fixed inset-0 z-[60] grid place-items-center bg-night/92 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <motion.img layoutId={`photo-${open}`} src={photos[open].src} alt={photos[open].caption ?? ""} className="max-h-[86vh] max-w-full rounded-xl object-contain" onClick={(e) => e.stopPropagation()} />
            <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-3 text-ivory" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="btn btn-ghost-light !py-2" onClick={() => setOpen((open - 1 + photos.length) % photos.length)}>
                Previous
              </button>
              {photos[open].link && (
                <a href={photos[open].link} target="_blank" rel="noreferrer" className="btn btn-ghost-light !py-2">
                  View on Facebook
                </a>
              )}
              <button type="button" className="btn btn-ghost-light !py-2" onClick={() => setOpen((open + 1) % photos.length)}>
                Next
              </button>
              <button type="button" className="btn btn-gold !py-2" onClick={() => setOpen(null)}>
                Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
