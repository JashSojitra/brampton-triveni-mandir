// Calendar feeds (.ics) people subscribe to from their phone or computer calendar.
// They read the same timers and events the site shows, so an admin save updates
// everyone's calendar on its next refresh (Apple and Outlook check every few hours, Google about daily).

import { settings } from "@/content/site";
import type { TimerSettings } from "@/content/timers";
import type { WhatsOnItem } from "@/content/whatsOn";

export const SITE = "https://bramptontrivenimandir.com";
export const FEEDS = {
  aarti: { file: "aarti.ics", name: "Triveni Mandir aarti times", blurb: "Morning, midday and evening aarti, every day." },
  programs: { file: "programs.ics", name: "Triveni Mandir programs and events", blurb: "Weekly satsang and programs, Sundarkand Path dates and upcoming events." },
} as const;
export type FeedKey = keyof typeof FEEDS;

const TZ = "America/Toronto";
const DAY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

// Toronto's rules, so every calendar app places local times correctly.
const VTIMEZONE = [
  "BEGIN:VTIMEZONE",
  `TZID:${TZ}`,
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:-0500",
  "TZOFFSETTO:-0400",
  "TZNAME:EDT",
  "DTSTART:19700308T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:-0400",
  "TZOFFSETTO:-0500",
  "TZNAME:EST",
  "DTSTART:19701101T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
];

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Lines longer than 75 bytes are folded, as the format requires. */
function fold(line: string) {
  const out: string[] = [];
  let cur = "";
  let bytes = 0;
  for (const ch of line) {
    const b = Buffer.byteLength(ch);
    if (bytes + b > (out.length ? 74 : 75)) {
      out.push(cur);
      cur = "";
      bytes = 0;
    }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.join("\r\n ");
}

const hm = (t: string) => t.replace(":", "") + "00";
const ymd = (d: string) => d.replace(/-/g, "");
const utc = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** A minute count past "HH:MM", wrapping at the day; aarti blocks are 30 minutes. */
function plus(t: string, min: number) {
  const [h, m] = t.split(":").map(Number);
  const total = Math.min(h * 60 + m + min, 23 * 60 + 59);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/** First date on or after 2026-01-04 (a Sunday) that falls on this weekday. */
const firstOn = (dow: number) => `202601${String(4 + dow).padStart(2, "0")}`;

type Ev = { uid: string; summary: string; start: string; end: string; rrule?: string; description?: string; url?: string; alarm?: number };

function vevent(e: Ev, stamp: string) {
  const lines = [
    "BEGIN:VEVENT",
    `UID:${e.uid}@bramptontrivenimandir.com`,
    `DTSTAMP:${stamp}`,
    e.start,
    e.end,
    `SUMMARY:${esc(e.summary)}`,
    `LOCATION:${esc(`${settings.fullName}, ${settings.address}`)}`,
  ];
  if (e.rrule) lines.push(`RRULE:${e.rrule}`);
  if (e.description) lines.push(`DESCRIPTION:${esc(e.description)}`);
  lines.push(`URL:${e.url ?? SITE}`);
  if (e.alarm) lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.summary)}`, `TRIGGER:-PT${e.alarm}M`, "END:VALARM");
  lines.push("END:VEVENT");
  return lines;
}

const local = (prop: string, date: string, time: string) => `${prop};TZID=${TZ}:${date}T${hm(time)}`;

export function buildFeed(key: FeedKey, timers: TimerSettings, events: WhatsOnItem[], now = new Date()) {
  const feed = FEEDS[key];
  const stamp = utc(now);
  const list: Ev[] = [];

  if (key === "aarti") {
    for (const a of timers.aarti) {
      list.push({
        uid: `aarti-${slug(a.label)}`,
        summary: a.label,
        start: local("DTSTART", "20260101", a.time),
        end: local("DTEND", "20260101", plus(a.time, 30)),
        rrule: "FREQ=DAILY",
        description: `${a.label} at ${settings.fullName}. Everyone is welcome.\n${SITE}/visit`,
        url: `${SITE}/visit`,
      });
    }
  } else {
    for (const w of timers.weekly.filter((w) => w.on)) {
      list.push({
        uid: `weekly-${slug(w.title)}-${w.dow}`,
        summary: w.title,
        start: local("DTSTART", firstOn(w.dow), w.start),
        end: local("DTEND", firstOn(w.dow), w.end),
        rrule: `FREQ=WEEKLY;BYDAY=${DAY[w.dow]}`,
        description: `Every week at ${settings.fullName}.\n${SITE}/events`,
        url: `${SITE}/events`,
      });
    }
    for (const s of timers.series) {
      for (const d of s.dates) {
        list.push({
          uid: `series-${slug(s.title)}-${d}`,
          summary: s.title,
          start: local("DTSTART", ymd(d), s.start),
          end: local("DTEND", ymd(d), s.end),
          description: `${s.title} at ${settings.fullName}.\n${SITE}/events`,
          url: `${SITE}/events`,
          alarm: 60,
        });
      }
    }
    for (const e of events) {
      if (!e.startsAt) continue;
      const start = new Date(e.startsAt);
      if (Number.isNaN(start.getTime())) continue;
      const endDate = e.endsAt ? new Date(e.endsAt) : new Date(start.getTime() + 2 * 3600_000);
      const end = Number.isNaN(endDate.getTime()) || endDate <= start ? new Date(start.getTime() + 2 * 3600_000) : endDate;
      list.push({
        uid: `event-${e.id ?? slug(e.title)}-${utc(start).slice(0, 8)}`,
        summary: e.title,
        start: `DTSTART:${utc(start)}`,
        end: `DTEND:${utc(end)}`,
        description: [e.when, e.detail, `${SITE}/events`].filter(Boolean).join("\n"),
        url: e.action?.href?.startsWith("http") ? e.action.href : `${SITE}/events`,
        alarm: 60,
      });
    }
  }

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Brampton Triveni Mandir//Website//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(feed.name)}`,
    `NAME:${esc(feed.name)}`,
    `X-WR-CALDESC:${esc(feed.blurb)}`,
    `X-WR-TIMEZONE:${TZ}`,
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
    "X-PUBLISHED-TTL:PT6H",
    ...VTIMEZONE,
    ...list.flatMap((e) => vevent(e, stamp)),
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

/** Links that open the subscribe screen in each calendar app. */
export function subscribeLinks(key: FeedKey) {
  const https = `${SITE}/calendar/${FEEDS[key].file}`;
  const webcal = https.replace(/^https:/, "webcal:");
  return {
    file: https,
    apple: webcal,
    google: `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`,
    outlook: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(https)}&name=${encodeURIComponent(FEEDS[key].name)}`,
  };
}
