import sharp from "sharp";
import { instagramPhotoUrl } from "@/lib/facebook";

// Resized copies of the mandir's Instagram photos. Instagram's own addresses change every few days,
// so the site links here by photo ID and the CDN keeps each size for a year.
const SIZES = [480, 640, 960, 1600];

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{5,30}$/.test(id)) return new Response("Not found", { status: 404 });
  const asked = Number(new URL(request.url).searchParams.get("w")) || 960;
  const w = SIZES.find((s) => s >= asked) ?? 1600;

  const origin = await instagramPhotoUrl(id);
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
