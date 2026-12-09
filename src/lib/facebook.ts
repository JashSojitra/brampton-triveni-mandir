import { cacheLife, cacheTag } from "next/cache";
import { fallbackGallery } from "@/content/site";

export type GalleryPhoto = {
  src: string;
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
      const url = new URL(`https://graph.facebook.com/v21.0/${pageId}/photos`);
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
