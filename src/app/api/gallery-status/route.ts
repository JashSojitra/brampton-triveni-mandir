import { instagramStatus } from "@/lib/instagram";

// Health check for the gallery's Instagram connection. Shows no keys.
export async function GET() {
  const ig = await instagramStatus();
  return Response.json({ instagram: ig }, { headers: { "cache-control": "no-store" } });
}
