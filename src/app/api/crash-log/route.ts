// Phones report back after a tab died on the site: which page, how far down, and which section.
// Written to the server log only (read in Vercel's runtime logs); nothing personal is kept.

export async function POST(req: Request) {
  try {
    const raw = await req.text();
    if (raw.length > 4000) return new Response(null, { status: 413 });
    const data = JSON.parse(raw);
    console.warn("[crash-report]", JSON.stringify({ ...data, ua: req.headers.get("user-agent")?.slice(0, 200) }));
  } catch {}
  return new Response(null, { status: 204 });
}
