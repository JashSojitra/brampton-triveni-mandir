import { randomUUID } from "node:crypto";
import { q } from "@/lib/db";
import { audit, Forbidden, requireRole } from "@/lib/staff";

const TYPES: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };
const MAX = 4 * 1024 * 1024;

// The dashboard shrinks each flyer to WebP in the browser first, so uploads are usually a few hundred KB.
export async function POST(req: Request) {
  try {
    const me = await requireRole("editor");
    const form = await req.formData();
    const file = form.get("file");
    const w = Number(form.get("w"));
    const h = Number(form.get("h"));
    if (!(file instanceof File) || !TYPES[file.type]) return Response.json({ error: "Upload a JPG, PNG or WebP image." }, { status: 400 });
    if (file.size > MAX) return Response.json({ error: "That image is over 4 MB. Try a smaller one." }, { status: 400 });
    if (!(w > 0 && h > 0 && w < 10000 && h < 10000)) return Response.json({ error: "Couldn't read the image size." }, { status: 400 });
    const id = randomUUID();
    await q(`INSERT INTO media (id, mime, bytes, w, h, created_by) VALUES ($1,$2,$3,$4,$5,$6)`, [id, file.type, Buffer.from(await file.arrayBuffer()), Math.round(w), Math.round(h), me.id]);
    await audit(me, "Uploaded an image", file.name);
    return Response.json({ url: `/media/${id}.${TYPES[file.type]}`, w: Math.round(w), h: Math.round(h) });
  } catch (e) {
    if (e instanceof Forbidden) return Response.json({ error: e.message }, { status: 403 });
    console.error(e);
    return Response.json({ error: "Upload failed. Try again." }, { status: 500 });
  }
}
