import { cacheLife, cacheTag } from "next/cache";
import { fallbackGallery } from "@/content/site";

export type GalleryPhoto = {
  src: string;
  /** a small copy for grids; falls back to src */
  thumb?: string;
  width?: number;
  height?: number;
  caption?: string;
  link?: string;
  date?: string;
};

type FbImage = { source: string; width: number; height: number };
type FbPhoto = { id: string; name?: string; link?: string; created_time?: string; images?: FbImage[] };

/**
 * Pulls the latest photos the mandir posts on its Facebook Page, so the gallery
 * updates itself with no double uploading. Needs two env vars (set in Vercel):
 *   FB_PAGE_ID     numeric id of the Brampton Triveni Mandir Page
 *   FB_PAGE_TOKEN  long-lived Page access token with pages_read_engagement
 * Cached and refreshed every hour. Falls back to local photos if not configured or if Facebook fails.
 */
export async function getGalleryPhotos(limit = 24): Promise<{ photos: GalleryPhoto[]; source: "facebook" | "local" }> {
  "use cache";
  cacheLife("hours");
  cacheTag("gallery");
  const pageId = process.env.FB_PAGE_ID;
  const token = process.env.FB_PAGE_TOKEN;

  if (pageId && token) {
    try {
      const url = new URL(`https://graph.facebook.com/v27.0/${pageId}/photos`);
      url.searchParams.set("type", "uploaded");
      url.searchParams.set("fields", "name,link,created_time,images");
      url.searchParams.set("limit", String(limit));
      url.searchParams.set("access_token", token);
      const res = await fetch(url);
      if (res.ok) {
        const json = (await res.json()) as { data?: FbPhoto[] };
        const photos = (json.data ?? [])
          .map((p) => {
            // pick a version around 1200px wide rather than the full original
            const imgs = [...(p.images ?? [])].sort((a, b) => a.width - b.width);
            const best = imgs.find((i) => i.width >= 1000) ?? imgs[imgs.length - 1];
            if (!best) return null;
            return {
              src: best.source,
              width: best.width,
              height: best.height,
              caption: p.name?.split("\n")[0]?.slice(0, 120),
              link: p.link,
              date: p.created_time,
            } satisfies GalleryPhoto;
          })
          .filter(Boolean) as GalleryPhoto[];
        if (photos.length) return { photos, source: "facebook" };
      }
    } catch {
      // fall through to local photos
    }
  }

  return { photos: fallbackGallery.map((src) => ({ src })), source: "local" };
}

export type GalleryEvent = {
  id: string;
  title: string;
  /** ISO date, used for sorting, the year filter and the date line */
  date?: string;
  link?: string;
  linkLabel?: string;
  /** total photos in the album, when Facebook says (the strip only shows the first few) */
  count?: number;
  photos: GalleryPhoto[];
  /** copied into the site's own storage, so it no longer needs Instagram */
  saved?: boolean;
};

type FbAlbum = { id: string; name?: string; link?: string; created_time?: string; updated_time?: string; count?: number; photos?: { data?: FbPhoto[] } };
type FbAttachment = { media_type?: string; media?: { image?: { src: string; width: number; height: number } }; subattachments?: { data?: FbAttachment[] } };
type FbPost = { id: string; message?: string; created_time?: string; permalink_url?: string; attachments?: { data?: FbAttachment[] } };

// Facebook's own automatic albums hold mixed photos, so they don't count as events
const SYSTEM_ALBUMS = /^(profile pictures|cover photos|timeline photos|mobile uploads|untitled album|instagram photos)$/i;

const pickImage = (images: FbImage[] = []) => {
  const sorted = [...images].sort((a, b) => a.width - b.width);
  return sorted.find((i) => i.width >= 1000) ?? sorted[sorted.length - 1];
};

/** First line of a post, tidied into a title. */
function titleFrom(message?: string) {
  const line = message?.split("\n").map((l) => l.trim()).find(Boolean);
  if (!line) return null;
  const clean = line.replace(/[#@]\S+/g, "").replace(/\s+/g, " ").trim();
  return clean.length > 90 ? `${clean.slice(0, 87).trimEnd()}…` : clean || null;
}

async function graph<T>(path: string, params: Record<string, string>): Promise<T | null> {
  const token = process.env.FB_PAGE_TOKEN;
  if (!token) return null;
  const url = new URL(`https://graph.facebook.com/v27.0/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("access_token", token);
  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.error("facebook:", path, res.status);
      return null;
    }
    return (await res.json()) as T;
  } catch (e) {
    console.error("facebook:", path, e);
    return null;
  }
}

/** Albums and multi-photo posts from the Facebook Page, one group per event, newest first. */
async function facebookEvents(): Promise<GalleryEvent[]> {
  const pageId = process.env.FB_PAGE_ID;
  if (!pageId || !process.env.FB_PAGE_TOKEN) return [];
  const [albums, posts] = await Promise.all([
    graph<{ data?: FbAlbum[] }>(`${pageId}/albums`, {
      fields: "name,link,created_time,updated_time,count,photos.limit(12){images,name,link,created_time}",
      limit: "40",
    }),
    graph<{ data?: FbPost[] }>(`${pageId}/posts`, {
      fields: "message,created_time,permalink_url,attachments{media_type,media,subattachments.limit(12){media_type,media}}",
      limit: "40",
    }),
  ]);

  const events: GalleryEvent[] = [];
  for (const a of albums?.data ?? []) {
    if (!a.name || SYSTEM_ALBUMS.test(a.name.trim())) continue;
    const photos = (a.photos?.data ?? [])
      .map((p) => {
        const img = pickImage(p.images);
        return img ? { src: img.source, width: img.width, height: img.height, caption: titleFrom(p.name) ?? undefined, link: p.link } : null;
      })
      .filter(Boolean) as GalleryPhoto[];
    if (photos.length) events.push({ id: `a-${a.id}`, title: a.name.trim(), date: a.created_time, link: a.link, linkLabel: "Full album on Facebook", count: a.count, photos });
  }
  for (const p of posts?.data ?? []) {
    const title = titleFrom(p.message);
    if (!title) continue;
    const media = (p.attachments?.data ?? []).flatMap((a) => (a.subattachments?.data?.length ? a.subattachments.data : [a]));
    const photos = media
      .filter((m) => m.media_type === "photo" && m.media?.image)
      .map((m) => ({ src: m.media!.image!.src, width: m.media!.image!.width, height: m.media!.image!.height, link: p.permalink_url }));
    // a single photo is usually a flyer or a notice, not an event
    if (photos.length >= 2) events.push({ id: `p-${p.id}`, title, date: p.created_time, link: p.permalink_url, linkLabel: "See the post", photos });
  }

  // an album and the post that announced it share their first photo; keep the album
  const seen = new Set<string>();
  return events
    .sort((x, y) => (y.date ?? "").localeCompare(x.date ?? ""))
    .filter((e) => {
      const key = e.photos[0].src.split("?")[0];
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

/**
 * The Gallery page, grouped by event. Facebook when its key is set (refreshed every hour);
 * until then the photo stories written in /admin, then the bundled photos.
 */
type GalleryResult = { events: GalleryEvent[]; source: "facebook" | "instagram" | "stories" | "local" };

/** Every album, including ones hidden in /admin/gallery. Refetched from Instagram and Facebook every hour. */
export async function getAllGalleryEvents(): Promise<GalleryResult> {
  "use cache";
  cacheLife("hours");
  cacheTag("gallery-source");
  cacheTag("stories");

  const { instagramEvents } = await import("./instagram");
  const { savedAlbums } = await import("./gallery-archive");
  const [fb, igLive, saved] = await Promise.all([facebookEvents(), instagramEvents(), savedAlbums()]);
  // a saved copy replaces the live one
  const savedIds = new Set(saved.map((e) => e.id));
  const ig = [...saved, ...igLive.filter((e) => !savedIds.has(e.id))];
  if (fb.length || ig.length) {
    // both can carry the same event; keep one per title and day
    const seen = new Set<string>();
    const events = [...fb, ...ig]
      .sort((x, y) => (y.date ?? "").localeCompare(x.date ?? ""))
      .filter((e) => {
        const key = `${e.title.toLowerCase().slice(0, 24)}|${(e.date ?? "").slice(0, 10)}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      // live albums are the newest 30; saved albums all stay
      .filter((e, i) => e.saved || i < 60);
    return { events, source: fb.length ? "facebook" : "instagram" };
  }

  const { getStories } = await import("./stories");
  const stories = (await getStories())
    .map((s) => {
      const photos: GalleryPhoto[] = [
        ...(s.cover ? [{ src: s.cover.url, width: s.cover.w, height: s.cover.h }] : []),
        ...s.photos.map((p) => ({ src: p.url, width: p.w, height: p.h, caption: p.caption })),
      ];
      return { id: `s-${s.id}`, title: s.title, date: s.eventDate ?? undefined, link: `/stories/${s.slug}`, linkLabel: "Read the story", photos } satisfies GalleryEvent;
    })
    .filter((e) => e.photos.length > 0);
  if (stories.length) return { events: stories, source: "stories" };

  return { events: [{ id: "local", title: "Moments from the Mandir", photos: fallbackGallery.map((src) => ({ src })) }], source: "local" };
}

/** Album IDs hidden from the public gallery in /admin/gallery. */
export async function hiddenGalleryIds(): Promise<string[]> {
  const { hasDb, q } = await import("./db");
  if (!hasDb) return [];
  try {
    const [row] = await q<{ value: string }>(`SELECT value FROM app_meta WHERE key = 'gallery_hidden'`);
    const ids = row ? JSON.parse(row.value) : [];
    return Array.isArray(ids) ? ids.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** The public Gallery page: every album except the hidden ones. */
export async function getGalleryEvents(): Promise<GalleryResult> {
  "use cache";
  cacheLife("hours");
  cacheTag("gallery");
  const [all, hidden] = await Promise.all([getAllGalleryEvents(), hiddenGalleryIds()]);
  const skip = new Set(hidden);
  return { ...all, events: all.events.filter((e) => !skip.has(e.id)) };
}

/** Instagram photo IDs mapped to their current (signed, changing) CDN address, for the /ig image route. */
export async function instagramPhotoUrl(id: string): Promise<string | null> {
  const { events } = await getAllGalleryEvents();
  for (const e of events) for (const p of e.photos) if ((p as GalleryPhoto & { igId?: string }).igId === id) return (p as GalleryPhoto & { origin?: string }).origin ?? null;
  return null;
}
