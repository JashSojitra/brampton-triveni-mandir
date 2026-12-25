"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import type { GalleryEvent } from "@/lib/facebook";

const fmt = new Intl.DateTimeFormat("en-CA", { month: "long", day: "numeric", year: "numeric", timeZone: "America/Toronto" });
const yearOf = (d?: string) => (d ? d.slice(0, 4) : "");
const when = (d?: string) => (d ? fmt.format(new Date(d.length === 10 ? `${d}T12:00:00` : d)) : "");
const PAGE = 12;

export default function EventGallery({ events }: { events: GalleryEvent[] }) {
  const years = useMemo(() => [...new Set(events.map((e) => yearOf(e.date)).filter(Boolean))], [events]);
  const [year, setYear] = useState("all");
  const [limit, setLimit] = useState(PAGE);
  const [album, setAlbum] = useState<GalleryEvent | null>(null);
  const [photo, setPhoto] = useState<number | null>(null);
  const list = year === "all" ? events : events.filter((e) => yearOf(e.date) === year);

  // Escape closes the photo first, then the album; arrows move between photos
  useEffect(() => {
    if (!album) return;
    const n = album.photos.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") (photo !== null ? setPhoto(null) : setAlbum(null));
      if (photo === null) return;
      if (e.key === "ArrowRight") setPhoto((photo + 1) % n);
      if (e.key === "ArrowLeft") setPhoto((photo - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [album, photo]);

  return (
    <>
      {years.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by year">
          {["all", ...years].map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={year === y}
              onClick={() => {
                setYear(y);
                setLimit(PAGE);
              }}
              className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors ${year === y ? "bg-ink text-ivory ring-ink" : "text-ink/80 ring-ink/20 hover:ring-ink/50"}`}
            >
              {y === "all" ? "All years" : y}
            </button>
          ))}
        </div>
      )}

      <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {list.slice(0, limit).map((ev) => {
          const [a, b, c] = ev.photos;
          const total = ev.count ?? ev.photos.length;
          return (
            <li key={ev.id}>
              <button type="button" onClick={() => setAlbum(ev)} className="group block w-full text-left" aria-label={`Open album: ${ev.title}, ${total} photos`}>
                <div className="grid aspect-[4/3] grid-cols-3 grid-rows-2 gap-1.5 overflow-hidden rounded-[1.2rem] bg-sand">
                  {a && <img src={a.thumb ? a.thumb.replace("w=640", "w=960") : a.src} alt="" loading="lazy" decoding="async" className={`h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-river)] group-hover:scale-[1.04] ${b ? "col-span-2 row-span-2" : "col-span-3 row-span-2"}`} />}
                  {b && <img src={b.thumb ? b.thumb.replace("w=640", "w=480") : b.src} alt="" loading="lazy" decoding="async" className={`h-full w-full object-cover ${c ? "" : "row-span-2"}`} />}
                  {c && (
                    <span className="relative block h-full w-full">
                      <img src={c.thumb ? c.thumb.replace("w=640", "w=480") : c.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                      {total > 3 && <span className="absolute inset-0 grid place-items-center bg-night/55 font-semibold text-ivory">+{total - 3}</span>}
                    </span>
                  )}
                </div>
                <h2 className="mt-3 line-clamp-2 font-display text-xl leading-snug group-hover:underline group-hover:underline-offset-4">{ev.title}</h2>
                <p className="mt-1 text-sm text-ink/65">
                  {when(ev.date)}
                  {ev.date && " · "}
                  {total} photos
                </p>
              </button>
            </li>
          );
        })}
      </ul>

      {list.length > limit && (
        <div className="mt-12 text-center">
          <button type="button" className="btn btn-ink" onClick={() => setLimit((l) => l + PAGE)}>
            Show more albums
          </button>
        </div>
      )}

      <AnimatePresence>
        {album && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={album.title}
            className="fixed inset-0 z-[200] overflow-y-auto bg-ivory"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mx-auto max-w-6xl px-5 pb-20 pt-6 md:px-8">
              <div className="sticky top-0 z-10 -mx-5 flex items-start justify-between gap-4 bg-ivory/95 px-5 py-4 backdrop-blur md:-mx-8 md:px-8">
                <div>
                  <h2 className="font-display text-2xl leading-tight md:text-4xl">{album.title}</h2>
                  <p className="mt-1 text-ink/65">
                    {when(album.date)}
                    {album.date && " · "}
                    {album.count ?? album.photos.length} photos
                    {album.link &&
                      (album.link.startsWith("http") ? (
                        <>
                          {" · "}
                          <a href={album.link} target="_blank" rel="noreferrer" className="link-underline font-semibold">{album.linkLabel ?? "See more"}</a>
                        </>
                      ) : (
                        <>
                          {" · "}
                          <Link href={album.link} className="link-underline font-semibold">{album.linkLabel ?? "See more"}</Link>
                        </>
                      ))}
                  </p>
                </div>
                <button type="button" className="btn btn-ink shrink-0 !py-2.5" onClick={() => setAlbum(null)} autoFocus>
                  Close
                </button>
              </div>
              <ul className="mt-4 columns-2 gap-3 md:columns-3 [&>li]:mb-3">
                {album.photos.map((p, i) => (
                  <li key={p.src + i} className="break-inside-avoid">
                    <button type="button" onClick={() => setPhoto(i)} className="block w-full overflow-hidden rounded-xl bg-sand" aria-label={`Open photo ${i + 1} of ${album.photos.length}`}>
                      <img src={p.thumb ?? p.src} alt={p.caption ?? ""} loading="lazy" decoding="async" className="block w-full" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <AnimatePresence>
              {photo !== null && (
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Photo ${photo + 1} of ${album.photos.length}`}
                  className="fixed inset-0 z-[210] grid place-items-center bg-night/95 p-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setPhoto(null)}
                >
                  <p className="absolute inset-x-0 top-5 text-center text-sm text-ivory/70">{photo + 1} of {album.photos.length}</p>
                  <img src={album.photos[photo].src} alt={album.photos[photo].caption ?? ""} className="max-h-[80svh] max-w-full rounded-xl object-contain" onClick={(e) => e.stopPropagation()} />
                  <div className="absolute inset-x-0 bottom-6 flex flex-wrap justify-center gap-3" onClick={(e) => e.stopPropagation()}>
                    <button type="button" className="btn btn-ghost-light !py-2" onClick={() => setPhoto((photo - 1 + album.photos.length) % album.photos.length)}>Previous</button>
                    <button type="button" className="btn btn-ghost-light !py-2" onClick={() => setPhoto((photo + 1) % album.photos.length)}>Next</button>
                    <button type="button" className="btn btn-gold !py-2" onClick={() => setPhoto(null)}>Back to album</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
