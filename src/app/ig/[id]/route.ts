import sharp from "sharp";
import { instagramPhotoUrl } from "@/lib/facebook";
import { instagramToken } from "@/lib/instagram";

async function lookup(id: string) {
  const token = await instagramToken();
  if (!token) return null;
  const base = token.startsWith("IG") ? "https://graph.instagram.com" : "https://graph.facebook.com/v27.0";
  const res = await fetch(`${base}/${id}?fields=media_type,media_url,thumbnail_url&access_token=${encodeURIComponent(token)}`);
  if (!res.ok) return null;
  const j = (await res.json()) as { media_type?: string; media_url?: string; thumbnail_url?: string };
  return (j.media_type === "VIDEO" ? j.thumbnail_url : j.media_url) ?? null;
}

// Resized copies of the mandir's Instagram photos. Instagram's own addresses change every few days,
// so the site links here by photo ID and the CDN keeps each size for a year.
const SIZES = [480, 640, 960, 1600];

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{5,30}$/.test(id)) return new Response("Not found", { status: 404 });
  const asked = Number(new URL(request.url).searchParams.get("w")) || 960;
  const w = SIZES.find((s) => s >= asked) ?? 1600;

  // any post or photo of the account works: albums on the gallery come from the cache, the import picker asks Instagram
  const origin = (await instagramPhotoUrl(id)) ?? (await lookup(id));
  if (!origin) return new Response("Not found", { status: 404, headers: { "cache-control": "public, max-age=300" } });
  const res = await fetch(origin);
  if (!res.ok) return new Response("Not found", { status: 404, headers: { "cache-control": "public, max-age=300" } });

  const out = await sharp(Buffer.from(await res.arrayBuffer()))
    .rotate()
    .resize({ width: w, withoutEnlargement: true })
    .webp({ quality: w <= 640 ? 70 : 76 })
    .toBuffer();
  return new Response(new Uint8Array(out), {
    headers: {
      "content-type": "image/webp",
      "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
