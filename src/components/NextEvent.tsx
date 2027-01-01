"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTimers } from "./TimerSettings";
import type { TimerSettings } from "@/content/timers";

/** A dated event from the dashboard (events and notices with a start time). */
export type Special = { title: string; startsAt: string; endsAt?: string };

type Slot = { title: string; start: number; end: number; special: boolean };
export type Next = Slot & { now: number };

const TZ = "America/Toronto";

// Milliseconds to add to a UTC time to get Toronto wall-clock time at that moment.
function offset(ts: number) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(new Date(ts))
      .map((x) => [x.type, x.value]),
  );
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - ts;
}
/** A Toronto wall-clock time as a real moment, daylight saving included. */
function toronto(y: number, mo: number, d: number, hm: string) {
  const [h, m] = hm.split(":").map(Number);
  const guess = Date.UTC(y, mo, d, h, m);
  return guess - offset(guess - offset(guess));
}

export function upcoming(specials: Special[], t: TimerSettings, now: number): Next | null {
  const list: Slot[] = specials.map((s) => {
    const start = Date.parse(s.startsAt);
    return { title: s.title, start, end: s.endsAt ? Date.parse(s.endsAt) : start + 2 * 36e5, special: true };
  });
  // date series from /admin/timers (like the monthly Sundarkand Path), unless an event already covers that time
  for (const s of t.series) {
    for (const ymd of s.dates) {
      const [y, mo, d] = ymd.split("-").map(Number);
      const start = toronto(y, mo - 1, d, s.start);
      const end = toronto(y, mo - 1, d, s.end);
      if (!list.some((x) => x.start < end && x.end > start)) list.push({ title: s.title, start, end, special: true });
    }
  }
  // the usual weekly programs for the next two weeks, skipped when something special is on at the same time
  const today = new Date(now + offset(now));
  for (let i = 0; i < 15; i++) {
    const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i));
    for (const p of t.weekly) {
      if (!p.on || p.dow !== day.getUTCDay()) continue;
      const start = toronto(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), p.start);
      const end = toronto(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), p.end);
      if (list.some((x) => x.special && x.start < end && x.end > start)) continue;
      list.push({ title: p.title, start, end, special: false });
    }
  }
  const next = list.filter((x) => x.end > now).sort((a, b) => a.start - b.start)[0];
  return next ? { ...next, now } : null;
}

function useNext(specials: Special[]) {
  const timers = useTimers();
  const [n, setN] = useState<Next | null | undefined>(undefined);
  useEffect(() => {
    const tick = () => setN(upcoming(specials, timers, Date.now()));
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, [specials, timers]);
  return n;
}

export function when(start: number, now: number) {
  const d = new Date(start);
  const sameDay = (a: number, b: number) => new Date(a).toLocaleDateString("en-CA", { timeZone: TZ }) === new Date(b).toLocaleDateString("en-CA", { timeZone: TZ });
  const time = d.toLocaleTimeString("en-CA", { timeZone: TZ, hour: "numeric", minute: "2-digit" }).replace(/\./g, "").replace(":00", "");
  if (sameDay(start, now)) return `Today, ${time}`;
  if (sameDay(start, now + 864e5)) return `Tomorrow, ${time}`;
  return `${d.toLocaleDateString("en-CA", { timeZone: TZ, weekday: "short", month: "short", day: "numeric" })}, ${time}`;
}
export function countdown(n: Next) {
  if (n.start <= n.now) return "Happening now";
  const m = Math.round((n.start - n.now) / 60000);
  if (m < 1) return "Starting now";
  if (m >= 48 * 60) return `in ${Math.round(m / 1440)} days`;
  const h = Math.floor(m / 60);
  return `in ${h ? `${h} h ` : ""}${m % 60} min`;
}

function Bell({ ring }: { ring: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-6 w-6 shrink-0 text-gold ${ring ? "animate-[wiggle_1.2s_ease-in-out_infinite]" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M6 16V11a6 6 0 1112 0v5l1.5 2h-15z" />
      <path d="M10 20.5a2 2 0 004 0" />
      <path d="M12 3V2" />
    </svg>
  );
}

/** Compact chip, the partner of the aarti chip. */
export function NextEventChip({ specials }: { specials: Special[] }) {
  const n = useNext(specials);
  const soon = !!n && n.start - n.now < 3 * 36e5;
  return (
    <Link
      href="/events"
      className="group inline-flex items-center gap-3 rounded-full bg-white/8 py-2 pl-3 pr-5 text-ivory ring-1 ring-ivory/15 backdrop-blur-sm transition-colors hover:bg-white/15"
      aria-live="polite"
    >
      <Bell ring={soon} />
      <span className="min-w-0 text-sm leading-tight">
        {n ? (
          <>
            <span className="block truncate font-semibold">
              {n.special && <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-gold align-middle" aria-label="Special event" />}
              Next: {n.title}
            </span>
            <span className="block whitespace-nowrap text-ivory/70">
              {n.start <= n.now ? "Happening now" : n.start - n.now < 12 * 36e5 ? `${when(n.start, n.now)} · ${countdown(n)}` : when(n.start, n.now)}
            </span>
          </>
        ) : (
          <span className="block font-semibold">See what&apos;s on this week</span>
        )}
      </span>
    </Link>
  );
}

/** Larger card for the Visit section, under the aarti dial. */
export function NextEventCard({ specials }: { specials: Special[] }) {
  const n = useNext(specials);
  if (n === undefined) return <div className="h-[92px]" aria-hidden />;
  if (!n) return null;
  return (
    <Link
      href="/events"
      className="group mt-6 flex items-center gap-4 rounded-2xl bg-night px-5 py-4 text-ivory shadow-[0_18px_40px_-28px_rgba(12,36,51,.8)] transition-transform hover:-translate-y-0.5"
      aria-live="polite"
    >
      <Bell ring={n.start - n.now < 3 * 36e5} />
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-ivory/65">{n.special ? "Next special event" : "Next program"}</span>
        <span className="block truncate font-display text-xl">{n.title}</span>
        <span className="block text-sm text-ivory/75">{when(n.start, n.now)}</span>
      </span>
      <span className="shrink-0 rounded-full bg-gold px-3 py-1 text-sm font-bold text-ink">{countdown(n)}</span>
    </Link>
  );
}
