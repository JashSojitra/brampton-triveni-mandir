"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { AartiChip } from "../AartiClock";
import Deva from "../ui/Deva";
import { wrapCls } from "@/lib/ui";
import { settings } from "@/content/site";

function useOpenNow() {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const check = () => {
      const now = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Toronto" }));
      const h = now.getHours() + now.getMinutes() / 60;
      setOpen(h >= 8 && h < 21);
    };
    check();
    const id = setInterval(check, 60000);
    return () => clearInterval(id);
  }, []);
  return open;
}

/** Everything a visitor needs today, in one glance: open or closed, next aarti, how to get here. */
export default function TodayStrip({ next }: { next?: React.ReactNode }) {
  const open = useOpenNow();
  return (
    <section aria-label="Today at the mandir" className="relative z-10 bg-ivory pt-4 md:pt-6">
      <div className={wrapCls}>
        <div data-sangam className="mb-6">
          <Deva hi="आज मंदिर में" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="on-night grid overflow-hidden rounded-[2rem] bg-night text-ivory md:grid-cols-[1.1fr_1.2fr_1.4fr_auto]"
        >
          <div className="flex items-center gap-4 border-b border-ivory/10 p-6 md:border-b-0 md:border-r md:p-8">
            <span className="relative flex h-3.5 w-3.5" aria-hidden>
              {open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf opacity-70" />}
              <span className={`relative inline-flex h-3.5 w-3.5 rounded-full ${open === false ? "bg-terra" : "bg-leaf"}`} />
            </span>
            <div>
              <p className="font-display text-2xl font-extrabold">{open === null ? "Open daily" : open ? "Open now" : "Closed now"}</p>
              <p className="text-sm text-ivory/65">Every day, 8 am to 9 pm</p>
            </div>
          </div>
          <div className="flex flex-col items-start justify-center gap-3 border-b border-ivory/10 p-6 md:border-b-0 md:border-r md:p-8">
            <AartiChip />
            {next}
          </div>
          <a href={settings.mapsUrl} target="_blank" rel="noreferrer" className="group flex items-center gap-4 border-b border-ivory/10 p-6 transition-colors hover:bg-white/[0.04] md:border-b-0 md:border-r md:p-8">
            <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0 text-gold" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
              <circle cx="12" cy="10" r="2.3" />
            </svg>
            <span>
              <span className="block font-semibold group-hover:text-gold">20 Daviselm Drive, Brampton</span>
              <span className="text-sm text-ivory/65">Get directions in Google Maps</span>
            </span>
          </a>
          <div className="flex items-center gap-2 p-6 md:p-8">
            <a href={settings.phoneHref} className="btn btn-gold">
              Call
            </a>
            <Link href="/visit" className="btn btn-ghost-light">
              Plan a visit
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
