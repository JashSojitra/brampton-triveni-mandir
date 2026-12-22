import { hasDb, q } from "@/lib/db";

// Flyers uploaded from the admin dashboard. Each upload gets a new id, so the file never changes.
export async function GET(_req: Request, ctx: RouteContext<"/media/[file]">) {
  const { file } = await ctx.params;
  const id = file.replace(/\.[a-z0-9]+$/i, "");
  if (!hasDb || !/^[a-z0-9-]{8,64}$/i.test(id)) return new Response("Not found", { status: 404 });
  const [row] = await q<{ mime: string; bytes: Buffer }>(`SELECT mime, bytes FROM media WHERE id = $1`, [id]);
  if (!row) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(row.bytes), {
    headers: {
      "Content-Type": row.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      // let Vercel's CDN keep a copy too, so each photo is read from the database once, not per visitor
      "CDN-Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
