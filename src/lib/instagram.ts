import "server-only";
import { hasDb, q } from "./db";
import type { GalleryEvent, GalleryPhoto } from "./facebook";

/*
 * Instagram API with Instagram Login. Its key lasts 60 days, so we renew it ourselves:
 * the newest key is kept in app_meta and refreshed once it is 20 days old.
 * IG_TOKEN in Vercel is only the starting key.
 */

const API = "https://graph.instagram.com";
const KEY = "ig_token";

type Stored = { token: string; seed?: string; refreshedAt: string; expiresAt: string; lastError?: string; checkedAt?: string };

async function readStored(): Promise<Stored | null> {
  if (!hasDb) return null;
  try {
    const [row] = await q<{ value: string }>(`SELECT value FROM app_meta WHERE key = $1`, [KEY]);
    return row ? (JSON.parse(row.value) as Stored) : null;
  } catch {
    return null;
  }
}

async function writeStored(s: Stored) {
  if (!hasDb) return;
  await q(`INSERT INTO app_meta (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [KEY, JSON.stringify(s)]);
}

const days = (ms: number) => ms / 86_400_000;

/** The current Instagram key, renewed when it is 20 or more days old. */
export async function instagramToken(): Promise<string | null> {
  const seed = process.env.IG_TOKEN?.trim();
  let stored = await readStored();
  // first run, or a new key was pasted into Vercel: start from it
  if (seed && (!stored || stored.seed !== seed)) {
    const expires = seed.startsWith("IG") ? new Date(Date.now() + 60 * 86_400_000).toISOString() : "never";
    stored = { token: seed, seed, refreshedAt: new Date().toISOString(), expiresAt: expires };
    await writeStored(stored).catch(() => {});
  }
  if (!stored) return null;

  if (stored.token.startsWith("IG") && days(Date.now() - Date.parse(stored.refreshedAt)) >= 20) {
    try {
      const res = await fetch(`${API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(stored.token)}`);
      const j = (await res.json()) as { access_token?: string; expires_in?: number; error?: { message?: string } };
      if (res.ok && j.access_token) {
        stored = { token: j.access_token, seed: stored.seed, refreshedAt: new Date().toISOString(), expiresAt: new Date(Date.now() + (j.expires_in ?? 5_184_000) * 1000).toISOString() };
      } else {
        stored = { ...stored, lastError: j.error?.message ?? `refresh failed (${res.status})` };
        console.error("instagram: key renewal failed", res.status);
      }
      await writeStored(stored);
    } catch (e) {
      console.error("instagram: key renewal failed", e);
    }
  }
  return stored.token;
}

/** For the admin overview and the reminder check. Never includes the key. */
export async function instagramStatus() {
  const s = await readStored();
  if (!s && !process.env.IG_TOKEN) return { connected: false as const };
  const expiresAt = s?.expiresAt && s.expiresAt !== "never" ? s.expiresAt : null;
  const daysLeft = expiresAt ? Math.floor(days(Date.parse(expiresAt) - Date.now())) : null;
  const reminder = await reminderDue();
  return {
    connected: true as const,
    daysLeft,
    lastError: s?.lastError ?? null,
    reminderDue: reminder.due,
    reminderDaysLeft: reminder.daysLeft,
    needsRenewal: Boolean(s?.lastError) || (daysLeft !== null && daysLeft < 14),
    reminderSoon: reminder.daysLeft <= 14,
  };
}

type IgChild = { id?: string; media_type: string; media_url?: string; thumbnail_url?: string };
type IgMedia = IgChild & { id: string; caption?: string; permalink?: string; timestamp?: string; children?: { data?: IgChild[] } };

// posts that announce something coming up are flyers, not photos from an event
const PROMO = /(around the corner|almost here|coming soon|join us|don.t miss|register|sign up|upcoming|tomorrow|tonight|election|check ?out|save the date|let.s welcome|see you|book now|rsvp)/i;

function titleFrom(caption?: string) {
  const line = caption?.split("\n").map((l) => l.trim()).find((l) => l && !/^[#@]/.test(l));
  if (!line) return null;
  let clean = line
    .replace(/[#@]\S+/g, "")
    .replace(/[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  // keep the first sentence when the line runs long
  if (clean.length > 60) {
    const first = clean.match(/^.{12,80}?[.!?](?=\s|$)/)?.[0];
    if (first) clean = first;
  }
  clean = clean.replace(/[.\s]+$/, "");
  if (clean.length < 3) return null;
  return clean.length > 80 ? `${clean.slice(0, 77).trimEnd()}…` : clean;
}

/** Instagram carousels (two or more photos) as gallery events, newest first. */
export async function instagramEvents(): Promise<GalleryEvent[]> {
  const token = await instagramToken();
  if (!token) return [];
  try {
    const fields = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{id,media_type,media_url,thumbnail_url}";
    // Instagram-login keys use graph.instagram.com; Meta system-user keys use graph.facebook.com with the account ID
    const base = token.startsWith("IG") ? `${API}/me/media` : `https://graph.facebook.com/v27.0/${process.env.IG_USER_ID ?? "17841448850773560"}/media`;
    const res = await fetch(`${base}?fields=${fields}&limit=50&access_token=${encodeURIComponent(token)}`);
    if (!res.ok) {
      console.error("instagram: media", res.status);
      // a rejected key (400/401/403) means the connection needs renewing; note it for the admin warning
      if ([400, 401, 403].includes(res.status)) {
        const s = await readStored();
        if (s) await writeStored({ ...s, lastError: `Instagram refused the key (${res.status})` }).catch(() => {});
      }
      return [];
    }
    const s = await readStored();
    if (s?.lastError) await writeStored({ ...s, lastError: undefined, checkedAt: new Date().toISOString() }).catch(() => {});
    const { data = [] } = (await res.json()) as { data?: IgMedia[] };
    const events: GalleryEvent[] = [];
    for (const m of data) {
      if (m.media_type !== "CAROUSEL_ALBUM") continue;
      if (PROMO.test(m.caption?.split("\n")[0] ?? "")) continue;
      const title = titleFrom(m.caption);
      if (!title) continue;
      // Instagram serves originals up to 4096 px; the site shows resized copies from /ig/<id>, cached for a year
      const photos: GalleryPhoto[] = (m.children?.data ?? [])
        .map((c) => ({ id: c.id, origin: c.media_type === "IMAGE" ? c.media_url : c.thumbnail_url }))
        .filter((c): c is { id: string; origin: string } => Boolean(c.id && c.origin))
        .map((c) => ({ src: `/ig/${c.id}?w=1600`, thumb: `/ig/${c.id}?w=640`, igId: c.id, origin: c.origin, link: m.permalink }));
      if (photos.length >= 2) events.push({ id: `ig-${m.id}`, title, date: m.timestamp, link: m.permalink, linkLabel: "See it on Instagram", photos });
    }
    return events;
  } catch (e) {
    console.error("instagram: media", e);
    return [];
  }
}

/* A check-in reminder Jash can reset from /admin/gallery. The key itself doesn't expire,
   but Meta can still revoke it (a password change, an app review rule), so we look at it every so often. */
export const REMINDER_DAYS = 180;

export async function reminderDue(): Promise<{ due: string; daysLeft: number }> {
  let due: string | null = null;
  if (hasDb) {
    try {
      const [row] = await q<{ value: string }>(`SELECT value FROM app_meta WHERE key = 'ig_reminder'`);
      due = row?.value ?? null;
    } catch {}
  }
  if (!due) {
    const stored = await readStored();
    const from = stored?.refreshedAt ? Date.parse(stored.refreshedAt) : Date.now();
    due = new Date(from + REMINDER_DAYS * 86_400_000).toISOString().slice(0, 10);
  }
  return { due, daysLeft: Math.ceil(days(Date.parse(`${due}T12:00:00`) - Date.now())) };
}
