"use client";

import Link from "next/link";
import { settings } from "@/content/site";
import { Bell } from "./Header";

const icon = "h-5 w-5";

export default function MobileDock() {
  const items = [
    {
      label: "Call",
      href: settings.phoneHref,
      svg: (
        <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          <path d="M5 4h3l1.6 4-2 1.3a11 11 0 0 0 5.1 5.1l1.3-2 4 1.6v3a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" />
        </svg>
      ),
    },
    {
      label: "Directions",
      href: settings.mapsUrl,
      external: true,
      svg: (
        <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
          <circle cx="12" cy="10" r="2.3" />
        </svg>
      ),
    },
    {
      label: "Book a hall",
      href: settings.hallBookingForm,
      external: true,
      svg: (
        <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          <rect x="4" y="5" width="16" height="15" rx="2" />
          <path d="M4 10h16M9 3v4M15 3v4" />
        </svg>
      ),
    },
    { label: "Donate", href: "/#give", svg: <Bell className={icon} />, gold: true },
  ];

  return (
    <nav aria-label="Quick actions" className="fixed inset-x-3 bottom-3 z-40 md:hidden">
      <ul className="grid grid-cols-4 gap-1 rounded-[1.4rem] bg-night/92 p-1.5 shadow-[0_12px_40px_rgb(12_36_51/0.35)] backdrop-blur-md">
        {items.map((it) => {
          const cls = `flex flex-col items-center gap-0.5 rounded-[1rem] py-2 text-[0.7rem] font-semibold transition-colors active:scale-95 ${
            it.gold ? "bg-gold text-ink" : "text-ivory/90 hover:bg-white/10"
          }`;
          return (
            <li key={it.label}>
              {it.external ? (
                <a href={it.href} target="_blank" rel="noreferrer" className={cls}>
                  {it.svg}
                  {it.label}
                </a>
              ) : it.href.startsWith("tel:") ? (
                <a href={it.href} className={cls}>
                  {it.svg}
                  {it.label}
                </a>
              ) : (
                <Link href={it.href} className={cls}>
                  {it.svg}
                  {it.label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
