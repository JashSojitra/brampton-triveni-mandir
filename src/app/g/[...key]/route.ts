import { head } from "@vercel/blob";

// Saved gallery photos, served from our own domain so the CDN keeps them for a year.
export async function GET(_: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const { key } = await params;
  const path = key.join("/");
  if (!/^gallery\/\d{5,30}\/\d{5,30}-(640|1600)\.webp$/.test(path)) return new Response("Not found", { status: 404 });
  try {
    const meta = await head(path);
    const res = await fetch(meta.url);
    if (!res.ok) throw new Error(String(res.status));
    return new Response(res.body, {
      headers: { "content-type": "image/webp", "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable" },
    });
  } catch {
    return new Response("Not found", { status: 404, headers: { "cache-control": "public, max-age=60" } });
  }
}
