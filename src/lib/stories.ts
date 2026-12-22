import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { hasDb, q } from "./db";
import { ensureSchema } from "./schema";

export type StoryPhoto = { url: string; w: number; h: number; caption?: string };
export type Story = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover: { url: string; w: number; h: number } | null;
  photos: StoryPhoto[];
  festival: string | null;
  eventDate: string | null;
  published: boolean;
  updatedAt: string;
};

type Row = {
  id: string; slug: string; title: string; excerpt: string; body: string;
  cover_url: string | null; cover_w: number | null; cover_h: number | null;
  photos: StoryPhoto[]; festival: string | null; event_date: string | null; published: boolean; updated_at: string;
};

export const STORY_COLS = `id, slug, title, excerpt, body, cover_url, cover_w, cover_h, photos, festival,
  to_char(event_date, 'YYYY-MM-DD') AS event_date, published, updated_at::text`;

export const toStory = (r: Row): Story => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  excerpt: r.excerpt,
  body: r.body,
  cover: r.cover_url ? { url: r.cover_url, w: r.cover_w ?? 1600, h: r.cover_h ?? 1000 } : null,
  photos: Array.isArray(r.photos) ? r.photos : [],
  festival: r.festival,
  eventDate: r.event_date,
  published: r.published,
  updatedAt: r.updated_at,
});

/** Published stories, newest event first. */
export async function getStories(): Promise<Story[]> {
  "use cache";
  cacheTag("stories");
  cacheLife("hours");
  if (!hasDb) return [];
  try {
    await ensureSchema();
    const rows = await q<Row>(`SELECT ${STORY_COLS} FROM stories WHERE published ORDER BY event_date DESC NULLS LAST, published_at DESC`);
    return rows.map(toStory);
  } catch (e) {
    console.error("stories: none for now", e);
    return [];
  }
}

export async function getStory(slug: string): Promise<Story | null> {
  "use cache";
  cacheTag("stories");
  cacheLife("hours");
  if (!hasDb) return null;
  try {
    await ensureSchema();
    const [r] = await q<Row>(`SELECT ${STORY_COLS} FROM stories WHERE slug = $1 AND published`, [slug]);
    return r ? toStory(r) : null;
  } catch {
    return null;
  }
}

/** Festival key -> its newest published story, for linking festival cards. */
export async function storiesByFestival(): Promise<Record<string, string>> {
  const all = await getStories();
  const out: Record<string, string> = {};
  for (const s of all) if (s.festival && !out[s.festival]) out[s.festival] = s.slug;
  return out;
}

/* dashboard (not cached) */
export async function listAllStories(): Promise<Story[]> {
  await ensureSchema();
  const rows = await q<Row>(`SELECT ${STORY_COLS} FROM stories ORDER BY published, event_date DESC NULLS FIRST, updated_at DESC`);
  return rows.map(toStory);
}
export async function getStoryById(id: string): Promise<Story | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  await ensureSchema();
  const [r] = await q<Row>(`SELECT ${STORY_COLS} FROM stories WHERE id = $1`, [id]);
  return r ? toStory(r) : null;
}
