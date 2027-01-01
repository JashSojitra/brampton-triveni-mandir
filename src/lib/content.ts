import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { hasDb, q } from "./db";
import { ensureSchema } from "./schema";
import * as bundled from "@/content/whatsOn";
import type { FeaturedPopup, WhatsOnItem } from "@/content/whatsOn";
import { cleanTimers, defaultTimers, type TimerSettings } from "@/content/timers";
import { cleanTv, defaultTv, type TvConfig } from "@/content/tv";

export type Kind = "event" | "notice" | "class";

export type ItemRow = {
  id: string;
  kind: Kind;
  title: string;
  when_text: string;
  detail: string;
  tag: string;
  image_url: string;
  w: number;
  h: number;
  action_label: string;
  action_href: string;
  sort: number;
  visible: boolean;
  hide_after: string | null;
  /** Toronto wall-clock time, "YYYY-MM-DDTHH:MM", for the admin form */
  starts_local: string | null;
  ends_local: string | null;
  starts_at: Date | string | null;
  ends_at: Date | string | null;
  updated_at: string;
};

export type PopupRow = {
  id: string;
  kind: "event" | "announcement";
  title: string;
  when_text: string;
  detail: string;
  image_url: string;
  w: number;
  h: number;
  cta_label: string;
  cta_href: string;
  starts_on: string | null;
  ends_on: string | null;
  active: boolean;
  updated_at: string;
};

export const torontoToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });

export function toItem(r: ItemRow): WhatsOnItem {
  return {
    id: r.id,
    title: r.title,
    when: r.when_text || undefined,
    detail: r.detail || undefined,
    tag: r.tag || undefined,
    image: r.image_url,
    w: r.w,
    h: r.h,
    action: r.action_label && r.action_href ? { label: r.action_label, href: r.action_href } : undefined,
    startsAt: r.starts_at ? new Date(r.starts_at).toISOString() : undefined,
    endsAt: r.ends_at ? new Date(r.ends_at).toISOString() : undefined,
  };
}

export function toPopup(r: PopupRow): FeaturedPopup {
  return {
    id: r.id,
    kind: r.kind === "announcement" ? "announcement" : "event",
    title: r.title,
    when: r.when_text,
    detail: r.detail,
    image: r.image_url,
    w: r.w,
    h: r.h,
    cta: { label: r.cta_label, href: r.cta_href },
    startsOn: r.starts_on ?? "",
    endsOn: r.ends_on ?? "",
    version: `${r.id}:${new Date(r.updated_at).getTime()}`,
  };
}

// dates come back as YYYY-MM-DD strings rather than JS dates
export const DATE_SQL = `to_char(hide_after, 'YYYY-MM-DD') AS hide_after,
  to_char(starts_at AT TIME ZONE 'America/Toronto', 'YYYY-MM-DD"T"HH24:MI') AS starts_local,
  to_char(ends_at AT TIME ZONE 'America/Toronto', 'YYYY-MM-DD"T"HH24:MI') AS ends_local`;

export type WhatsOnData = { events: WhatsOnItem[]; announcements: WhatsOnItem[]; classes: WhatsOnItem[] };

const fallback: WhatsOnData = { events: bundled.events, announcements: bundled.announcements, classes: bundled.classes };

/** Everything the public strips show. Cached until an admin saves a change. */
export async function getWhatsOn(): Promise<WhatsOnData> {
  "use cache";
  cacheTag("whats-on");
  cacheLife("hours");
  if (!hasDb) return fallback;
  try {
    await ensureSchema();
    const rows = await q<ItemRow>(
      `SELECT *, ${DATE_SQL} FROM whats_on
       WHERE visible AND (hide_after IS NULL OR hide_after >= $1::date)
       ORDER BY (starts_at IS NULL), starts_at, sort, updated_at DESC`,
      [torontoToday()],
    );
    const of = (k: Kind) => rows.filter((r) => r.kind === k).map(toItem);
    return { events: of("event"), announcements: of("notice"), classes: of("class") };
  } catch (e) {
    console.error("whats-on: falling back to bundled content", e);
    return fallback;
  }
}

/** The one popup to show right now, if any. */
export async function getPopup(): Promise<FeaturedPopup | null> {
  "use cache";
  cacheTag("popup");
  cacheLife("hours");
  const today = torontoToday();
  if (!hasDb) {
    const p = bundled.featuredPopup;
    return !p.endsOn || p.endsOn >= today ? { ...p, version: `bundled:${p.title}:${p.endsOn}` } : null;
  }
  try {
    await ensureSchema();
    const [row] = await q<PopupRow>(
      `SELECT *, to_char(starts_on,'YYYY-MM-DD') AS starts_on, to_char(ends_on,'YYYY-MM-DD') AS ends_on FROM popups
       WHERE active AND (starts_on IS NULL OR starts_on <= $1::date) AND (ends_on IS NULL OR ends_on >= $1::date)
       ORDER BY updated_at DESC LIMIT 1`,
      [today],
    );
    return row ? toPopup(row) : null;
  } catch (e) {
    console.error("popup: none shown", e);
    return null;
  }
}

/** Aarti times, weekly programs and date series for the clocks. Cached until someone saves /admin/timers. */
export async function getTimers(): Promise<TimerSettings> {
  "use cache";
  cacheTag("timers");
  cacheLife("hours");
  if (!hasDb) return defaultTimers;
  try {
    await ensureSchema();
    const [row] = await q<{ value: string }>(`SELECT value FROM app_meta WHERE key = 'timers'`);
    return row ? cleanTimers(JSON.parse(row.value)) : defaultTimers;
  } catch (e) {
    console.error("timers: using defaults", e);
    return defaultTimers;
  }
}

/** What the mandir TVs show. Cached until someone saves /admin/tv. */
export async function getTvConfig(): Promise<TvConfig> {
  "use cache";
  cacheTag("tv");
  cacheLife("hours");
  if (!hasDb) return defaultTv;
  try {
    await ensureSchema();
    const [row] = await q<{ value: string }>(`SELECT value FROM app_meta WHERE key = 'tv'`);
    return row ? cleanTv(JSON.parse(row.value)) : defaultTv;
  } catch (e) {
    console.error("tv: using defaults", e);
    return defaultTv;
  }
}

/** Built-in photos replaced from the dashboard: original path -> uploaded copy. */
export async function getImageMap(): Promise<Record<string, string>> {
  "use cache";
  cacheTag("images");
  cacheLife("hours");
  if (!hasDb) return {};
  try {
    await ensureSchema();
    const rows = await q<{ src: string; url: string }>(`SELECT src, url FROM image_overrides`);
    return Object.fromEntries(rows.map((r) => [r.src, r.url]));
  } catch (e) {
    console.error("images: using the built-in photos", e);
    return {};
  }
}
