import "server-only";
import sharp from "sharp";
import { put } from "@vercel/blob";
import { hasDb, q } from "./db";
import { ensureSchema } from "./schema";
import { instagramToken } from "./instagram";
import type { GalleryEvent, GalleryPhoto } from "./facebook";

/*
 * Albums saved from Instagram into the site's own storage (Vercel Blob + the gallery_albums table).
 * Once saved they no longer need Instagram or its key.
 */

type SavedPhoto = { key: string; w: number; h: number };
type Row = { id: string; title: string; event_date: string | null; link: string | null; photos: SavedPhoto[] };

const IG_USER = () => process.env.IG_USER_ID ?? "17841448850773560";
const FIELDS = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{id,media_type,media_url,thumbnail_url}";

type IgChild = { id: string; media_type: string; media_url?: string; thumbnail_url?: string };
type IgPost = IgChild & { caption?: string; permalink?: string; timestamp?: string; children?: { data?: IgChild[] } };

async function graph<T>(path: string, params: Record<string, string>): Promise<T> {
  const token = await instagramToken();
  if (!token) throw new Error("Instagram isn't connected.");
  const base = token.startsWith("IG") ? "https://graph.instagram.com" : "https://graph.facebook.com/v27.0";
  const url = new URL(`${base}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("access_token", token);
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Instagram said no (${res.status}). Try again in a minute.`);
  return (await res.json()) as T;
}

export type PickerPost = { id: string; title: string; caption: string; date: string | null; link: string | null; count: number; kind: "album" | "photo" | "video"; saved: boolean };

/** One page of the account's posts, newest first, for the import picker. */
export async function listInstagramPosts(after?: string): Promise<{ posts: PickerPost[]; next: string | null }> {
  const me = token_base_me();
  const data = await graph<{ data?: IgPost[]; paging?: { cursors?: { after?: string }; next?: string } }>(`${await me}/media`, {
    fields: "id,caption,media_type,permalink,timestamp,children{id}",
    limit: "36",
    ...(after ? { after } : {}),
  });
  const ids = (data.data ?? []).map((p) => `ig-${p.id}`);
  const saved = new Set(ids.length && hasDb ? (await q<{ id: string }>(`SELECT id FROM gallery_albums WHERE id = ANY($1)`, [ids])).map((r) => r.id) : []);
  const posts: PickerPost[] = (data.data ?? []).map((p) => ({
    id: p.id,
    title: titleOf(p.caption) ?? "Untitled post",
    caption: (p.caption ?? "").slice(0, 300),
    date: p.timestamp ?? null,
    link: p.permalink ?? null,
    count: p.media_type === "CAROUSEL_ALBUM" ? (p.children?.data?.length ?? 0) : 1,
    kind: p.media_type === "CAROUSEL_ALBUM" ? "album" : p.media_type === "VIDEO" ? "video" : "photo",
    saved: saved.has(`ig-${p.id}`),
  }));
  return { posts, next: data.paging?.next ? (data.paging.cursors?.after ?? null) : null };
}

async function token_base_me() {
  const token = await instagramToken();
  return token?.startsWith("IG") ? "me" : IG_USER();
}

export function titleOf(caption?: string) {
  const line = caption?.split("\n").map((l) => l.trim()).find((l) => l && !/^[#@]/.test(l));
  if (!line) return null;
  let clean = line.replace(/[#@]\S+/g, "").replace(/[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]/gu, "").replace(/\s+/g, " ").trim();
  if (clean.length > 60) {
    const first = clean.match(/^.{12,80}?[.!?](?=\s|$)/)?.[0];
    if (first) clean = first;
  }
  clean = clean.replace(/[.\s]+$/, "");
  if (clean.length < 3) return null;
  return clean.length > 80 ? `${clean.slice(0, 77).trimEnd()}…` : clean;
}

/** Copies one Instagram post's photos into the site's storage and records the album. */
export async function saveInstagramPost(id: string, by: string, title?: string): Promise<{ title: string; photos: number }> {
  if (!/^\d{5,30}$/.test(id)) throw new Error("That post wasn't found.");
  await ensureSchema();
  const post = await graph<IgPost>(id, { fields: FIELDS });
  const items: IgChild[] = post.media_type === "CAROUSEL_ALBUM" ? (post.children?.data ?? []) : [post];
  const photos: SavedPhoto[] = [];
  for (const c of items) {
    const src = c.media_type === "VIDEO" ? c.thumbnail_url : c.media_url;
    if (!src) continue;
    const res = await fetch(src);
    if (!res.ok) continue;
    const img = sharp(Buffer.from(await res.arrayBuffer())).rotate();
    const big = await img.clone().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 76 }).toBuffer({ resolveWithObject: true });
    const small = await img.clone().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 70 }).toBuffer();
    const key = `gallery/${post.id}/${c.id}`;
    await put(`${key}-1600.webp`, big.data, { access: "public", contentType: "image/webp", addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 31536000 });
    await put(`${key}-640.webp`, small, { access: "public", contentType: "image/webp", addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 31536000 });
    photos.push({ key, w: big.info.width, h: big.info.height });
  }
  if (!photos.length) throw new Error("No photos could be copied from that post.");
  const name = (title?.trim() || titleOf(post.caption) || "Moments from the Mandir").slice(0, 200);
  await q(
    `INSERT INTO gallery_albums (id, title, event_date, link, photos, saved_by) VALUES ($1,$2,$3,$4,$5,$6)
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, photos = EXCLUDED.photos, link = EXCLUDED.link, event_date = EXCLUDED.event_date`,
    [`ig-${post.id}`, name, post.timestamp ?? null, post.permalink ?? null, JSON.stringify(photos), by],
  );
  return { title: name, photos: photos.length };
}

export async function renameSavedAlbum(id: string, title: string) {
  await q(`UPDATE gallery_albums SET title = $2 WHERE id = $1`, [id, title.trim().slice(0, 200)]);
}

/** Saved albums, newest first, ready for the gallery. Photos load through /g/<key> so the CDN keeps them. */
export async function savedAlbums(): Promise<GalleryEvent[]> {
  if (!hasDb) return [];
  try {
    await ensureSchema();
    const rows = await q<Row>(`SELECT id, title, event_date::text, link, photos FROM gallery_albums ORDER BY event_date DESC NULLS LAST`);
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      date: r.event_date ? new Date(r.event_date).toISOString() : undefined,
      link: r.link ?? undefined,
      linkLabel: "See it on Instagram",
      saved: true,
      photos: (r.photos ?? []).map((p): GalleryPhoto => ({ src: `/g/${p.key}-1600.webp`, thumb: `/g/${p.key}-640.webp`, width: p.w, height: p.h, link: r.link ?? undefined })),
    }));
  } catch (e) {
    console.error("gallery: saved albums", e);
    return [];
  }
}
