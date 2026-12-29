import { cacheLife, cacheTag } from "next/cache";
import { getWhatsOn } from "@/lib/content";
import { mandirKnowledge } from "@/lib/helpdesk-knowledge";

const SITE = "https://bramptontrivenimandir.com";

/**
 * /llms.txt: a plain-text summary for AI search tools (ChatGPT, Perplexity, Google's AI
 * answers), so they describe the mandir correctly. Built only from public site content and
 * the live flyers; the staff-only AI knowledge base is never included.
 */
async function body() {
  "use cache";
  cacheTag("whats-on");
  cacheLife("hours");
  const live = await getWhatsOn();
  const pages = [
    ["Plan your visit: hours, aarti times, directions", "/visit"],
    ["Events: what's coming up, weekly programs, festivals", "/events"],
    ["Services: pujas, sanskars, Vivah Sanskar, jyotish", "/services"],
    ["Hall rentals: Hall Kailash and Hall Vaikunth", "/halls"],
    ["Triveni Vidya classes", "/learn"],
    ["Donate, sponsor, volunteer", "/get-involved"],
    ["Stories from past festivals", "/stories"],
    ["Our story and spiritual leaders", "/our-story"],
    ["Calendar feeds: aarti times (/calendar/aarti.ics) and programs and events (/calendar/programs.ics)", "/events#calendar"],
  ];
  return [
    mandirKnowledge(live),
    "",
    "## Pages",
    ...pages.map(([t, p]) => `- [${t}](${SITE}${p})`),
    "",
    "Prices for halls, pujas and sponsorships are not published; contact the office to ask.",
  ].join("\n");
}

export async function GET() {
  return new Response(await body(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
