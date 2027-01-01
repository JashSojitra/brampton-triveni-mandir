// What the mandir TVs show. Edited at /admin/tv and stored as one record, like the timers.

export type TvFlyer = {
  id: string;
  image: string;
  w: number;
  h: number;
  title: string;
  /** first and last day to show it (YYYY-MM-DD); empty means no limit */
  from: string;
  until: string;
  on: boolean;
};

export const TV_BUILTINS = [
  { id: "welcome", name: "Clock and what's next", note: "Big clock, next aarti and the next program. Shows twice per loop" },
  { id: "coming", name: "Coming up", note: "All upcoming event dates on one screen, from the Events page" },
  { id: "eventFlyers", name: "Event flyers", note: "Each event and notice flyer from the Events page, one by one" },
  { id: "whatsapp", name: "WhatsApp channel", note: "Phone preview and QR code" },
  { id: "classes", name: "Class index", note: "Every class on one screen" },
  { id: "classFlyers", name: "Classes, four at a time", note: "Flyers from the Classes page, four to a screen, each with its own QR code" },
  { id: "music", name: "Add: music classes", note: "From the old program guide; not on the Classes page yet" },
  { id: "dance", name: "Add: Bollywood and Bharatanatyam", note: "From the old program guide; not on the Classes page yet" },
  { id: "yoga", name: "Add: yoga", note: "From the old program guide; not on the Classes page yet" },
  { id: "steam", name: "Add: STEAM class", note: "From the old program guide; not on the Classes page yet" },
  { id: "baal", name: "Baal Shiksha", note: "The five-year program for children" },
  { id: "sundarkand", name: "Sundarkand Path", note: "This year's dates (from Timers) and QR codes for the path in three languages" },
  { id: "week", name: "Daily aarti and weekly programs", note: "From the Timers page" },
  { id: "unite", name: "Together we unite through", note: "Puja, kirtan, pravachan and sewa" },
  { id: "marriage", name: "Registered marriage signing", note: "" },
  { id: "gita", name: "Bhagwad Gita pravachan", note: "For funerals and shradh karma programs" },
  { id: "astrology", name: "Astrology", note: "Birth chart readings with Dr. Yudhishthir Dhanrajh" },
  { id: "halls", name: "Hall bookings", note: "Kailash and Vaikunth, with a QR to the booking form" },
  { id: "volunteer", name: "Volunteer", note: "Photos, steps and QR codes" },
  { id: "website", name: "Our website", note: "Phone preview and QR code" },
  { id: "place", name: "There is a place for you", note: "Closing photo collage" },
] as const;
export type TvBuiltin = (typeof TV_BUILTINS)[number]["id"];

export type TvConfig = {
  flyers: TvFlyer[];
  /** built-in slides that are switched off */
  off: TvBuiltin[];
  /** seconds per slide */
  seconds: number;
  /** show a flyer after every N built-in slides (0 = all flyers together near the start) */
  mix: number;
};

export const defaultTv: TvConfig = { flyers: [], off: [], seconds: 12, mix: 0 };

const day = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const image = (v: unknown) => {
  const s = text(v, 1000);
  return s.startsWith("/media/") || s.startsWith("/img/") || /^https:\/\/[^\s<>"]+$/i.test(s) ? s : "";
};

export function cleanTv(raw: unknown): TvConfig {
  const r = (raw ?? {}) as Partial<Record<keyof TvConfig, unknown>>;
  const ids = TV_BUILTINS.map((b) => b.id) as string[];
  const flyers = (Array.isArray(r.flyers) ? r.flyers : [])
    .slice(0, 60)
    .map((f: Record<string, unknown>) => ({
      id: text(f.id, 40) || Math.random().toString(36).slice(2, 10),
      image: image(f.image),
      w: Math.max(1, Math.round(Number(f.w) || 1920)),
      h: Math.max(1, Math.round(Number(f.h) || 1080)),
      title: text(f.title, 120),
      from: day(f.from),
      until: day(f.until),
      on: f.on !== false,
    }))
    .filter((f) => f.image);
  const off = (Array.isArray(r.off) ? r.off : []).filter((x): x is TvBuiltin => ids.includes(x as string));
  const seconds = Math.min(60, Math.max(5, Math.round(Number(r.seconds) || defaultTv.seconds)));
  const mix = Math.min(5, Math.max(0, Math.round(Number(r.mix ?? defaultTv.mix))));
  return { flyers, off, seconds, mix };
}

/** Is this flyer up today? */
export const flyerLive = (f: TvFlyer, today: string) => f.on && (!f.from || f.from <= today) && (!f.until || f.until >= today);
