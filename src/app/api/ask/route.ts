import { HELPDESK_RULES } from "@/lib/helpdesk-knowledge";
import { knowledgeText } from "@/lib/knowledge";

/**
 * AI helpdesk. Answers a typed question from the mandir's information using Claude Haiku.
 *
 * Turned on by environment variables (see README):
 *   ANTHROPIC_API_KEY          the mandir's API key
 *   UPSTASH_REDIS_REST_URL     a free Upstash Redis database, used only to count questions
 *   UPSTASH_REDIS_REST_TOKEN   (Vercel's Upstash integration names these KV_REST_API_URL / KV_REST_API_TOKEN; both work)
 *   HELPDESK_MONTHLY_LIMIT     questions allowed per calendar month, default 1000
 *
 * Without a key, or once the month's limit is used, it replies { mode: "scripted" } and the
 * website answers from its built-in scripted replies instead. Questions are never stored.
 */

const MODEL = "claude-haiku-5-5";
const PER_VISITOR_PER_HOUR = 10;
const PER_VISITOR_PER_DAY = 25;

// Tolerates a value pasted from a .env file, like NAME="value", so a copy-paste slip doesn't switch the AI off.
const clean = (v?: string) => v?.trim().replace(/^[A-Z_]+=/, "").replace(/^["']|["']$/g, "").trim() || undefined;
const redisUrl = () => clean(process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL);
const redisToken = () => clean(process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN);

/** Increment a counter that expires on its own; returns the new count. */
async function bump(key: string, ttlSeconds: number) {
  const res = await fetch(`${redisUrl()}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${redisToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify([
      ["INCR", key],
      ["EXPIRE", key, String(ttlSeconds), "NX"],
    ]),
    cache: "no-store",
  });
  if (!res.ok) throw new Error("counter unavailable");
  const out = (await res.json()) as { result: number }[];
  return out[0].result;
}

type Turn = { role: "user" | "assistant"; text: string };

export async function POST(request: Request) {
  const key = clean(process.env.ANTHROPIC_API_KEY);
  // without both a key and a counter we can't promise the monthly cap, so stay scripted
  if (!key || !redisUrl() || !redisToken()) return Response.json({ mode: "scripted", reason: "not-configured" });

  let question = "";
  let history: Turn[] = [];
  let lang: string | null = null;
  try {
    const body = (await request.json()) as { question?: string; history?: Turn[]; lang?: string };
    lang = ({ hi: "Hindi", gu: "Gujarati", pa: "Punjabi" } as Record<string, string>)[body.lang ?? ""] ?? null;
    question = (body.question ?? "").trim().slice(0, 300);
    history = (body.history ?? []).filter((t) => (t.role === "user" || t.role === "assistant") && typeof t.text === "string").slice(-4);
  } catch {
    return Response.json({ mode: "scripted", reason: "invalid" }, { status: 400 });
  }
  if (!question) return Response.json({ mode: "scripted", reason: "invalid" }, { status: 400 });

  const now = new Date();
  const month = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const limit = Number(process.env.HELPDESK_MONTHLY_LIMIT ?? 1000);
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";

  try {
    const perVisitor = await bump(`helpdesk:ip:${ip}:${now.toISOString().slice(0, 13)}`, 3600);
    if (perVisitor > PER_VISITOR_PER_HOUR) return Response.json({ mode: "scripted", reason: "visitor-limit" });
    const perDay = await bump(`helpdesk:ipday:${ip}:${now.toISOString().slice(0, 10)}`, 86400);
    if (perDay > PER_VISITOR_PER_DAY) return Response.json({ mode: "scripted", reason: "visitor-limit" });
    const used = await bump(`helpdesk:month:${month}`, 60 * 60 * 24 * 40);
    if (used > limit) return Response.json({ mode: "scripted", reason: "monthly-limit" });
  } catch {
    return Response.json({ mode: "scripted", reason: "counter" });
  }

  const messages = [
    ...history.map((t) => ({ role: t.role, content: t.text.slice(0, 600) })),
    // a language chosen with the buttons wins over the keyboard the visitor typed with
    { role: "user" as const, content: lang ? `${question}\n\n<reply_language>${lang}</reply_language>` : question },
  ];
  // the conversation must start with the visitor
  while (messages.length && messages[0].role !== "user") messages.shift();

  try {
    const res = await fetch(`${process.env.ANTHROPIC_BASE_URL ?? "https://api.anthropic.com"}/v1/messages`, {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        // short factual answers: no thinking, and room for Gurmukhi and Gujarati, which take more tokens
        max_tokens: 600,
        thinking: { type: "disabled" },
        system: [{ type: "text", text: `${HELPDESK_RULES}\n\n<mandir_information>\n${await knowledgeText()}\n</mandir_information>`, cache_control: { type: "ephemeral" } }],
        messages,
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      // log the status and Anthropic's error type (never the key) so problems are easy to spot in Vercel's logs
      const err = (await res.json().catch(() => null)) as { error?: { type?: string; message?: string } } | null;
      console.error("helpdesk provider error", res.status, err?.error?.type, err?.error?.message?.slice(0, 200));
      return Response.json({ mode: "scripted", reason: "provider" });
    }
    const data = (await res.json()) as { content?: { type: string; text?: string }[]; stop_reason?: string; usage?: { output_tokens?: number } };
    const text = (data.content ?? [])
      .filter((c) => c.type === "text")
      .map((c) => c.text)
      .join("")
      .trim();
    if (!text) {
      console.error("helpdesk empty reply", data.stop_reason, data.usage?.output_tokens, (data.content ?? []).map((c) => c.type).join(","));
      return Response.json({ mode: "scripted", reason: "empty" });
    }
    return Response.json({ mode: "ai", text });
  } catch (e) {
    console.error("helpdesk provider unreachable", e instanceof Error ? e.message : e);
    return Response.json({ mode: "scripted", reason: "provider" });
  }
}
