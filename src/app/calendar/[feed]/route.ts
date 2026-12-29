import { buildFeed, FEEDS, type FeedKey } from "@/lib/calendar";
import { getTimers, getWhatsOn } from "@/lib/content";

const byFile = Object.fromEntries(Object.entries(FEEDS).map(([k, f]) => [f.file, k as FeedKey]));

export async function GET(_req: Request, { params }: { params: Promise<{ feed: string }> }) {
  const key = byFile[(await params).feed];
  if (!key) return new Response("Not found", { status: 404 });
  const [timers, whatsOn] = await Promise.all([getTimers(), key === "programs" ? getWhatsOn() : null]);
  const body = buildFeed(key, timers, whatsOn?.events ?? []);
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="${FEEDS[key].file}"`,
      "Cache-Control": "public, max-age=0, s-maxage=1800, stale-while-revalidate=86400",
    },
  });
}
