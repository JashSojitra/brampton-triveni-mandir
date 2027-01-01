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
  { id: "welcome", name: "Welcome", note: "The mandir at dusk, live clock and opening hours" },
  { id: "coming", name: "Coming up", note: "The next six events, straight from the Events page" },
  { id: "whatsapp", name: "WhatsApp channel", note: "Big QR code and four steps to follow" },
  { id: "week", name: "Daily aarti and weekly programs", note: "From the Timers page" },
  { id: "unite", name: "Together we unite through", note: "Puja, kirtan, pravachan and sewa" },
  { id: "classes", name: "Classes", note: "Class names from the Classes page, with a QR to register" },
  { id: "services", name: "Services", note: "Halls, marriage signing, Gita pravachan and astrology" },
  { id: "halls", name: "Hall bookings", note: "Kailash and Vaikunth, with a QR to the booking form" },
  { id: "volunteer", name: "Volunteer", note: "Steps and QR codes for the form and channel" },
  { id: "website", name: "Our website", note: "QR code to the website" },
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

export const defaultTv: TvConfig = { flyers: [], off: [], seconds: 12, mix: 2 };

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
