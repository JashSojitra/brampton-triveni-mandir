import "server-only";
import { hasDb, q } from "./db";
import { ensureSchema } from "./schema";
import { DATE_SQL, toItem, torontoToday, type ItemRow } from "./content";
import { community, festivals, halls, hallAmenities, services, settings, weeklyKatha, weeklyPrograms } from "@/content/site";
import { cleanTimers, defaultTimers, DAYS, fmtClock, type TimerSettings } from "@/content/timers";
import { mandirKnowledge } from "./helpdesk-knowledge";

// The AI knowledge base: short, plain facts the helpdesk assistant answers from.
// Most entries are written automatically from the site's own content and refresh whenever
// that content changes. Admins can edit any entry (it then stops auto-updating), switch entries
// off, or add their own questions and answers.

export const SECTIONS = [
  "About the mandir",
  "Daily schedule",
  "Weekly programs",
  "Upcoming events",
  "Announcements",
  "Classes",
  "Pujas and services",
  "Halls",
  "Festivals",
  "Visiting and parking",
  "Giving",
  "Questions and answers",
] as const;

export type AutoEntry = { key: string; section: string; title: string; body: string; expires: string | null };

export type KnowledgeRow = {
  id: string;
  section: string;
  title: string;
  body: string;
  auto_key: string | null;
  edited: boolean;
  enabled: boolean;
  expires_on: string | null;
  updated_at: string;
};

const join = (parts: (string | undefined | null)[]) => parts.filter(Boolean).join(". ").replace(/\.\./g, ".");
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

async function liveData() {
  const rows = await q<ItemRow>(
    `SELECT *, ${DATE_SQL} FROM whats_on
     WHERE visible AND (hide_after IS NULL OR hide_after >= $1::date)
     ORDER BY (starts_at IS NULL), starts_at, sort`,
    [torontoToday()],
  );
  const [t] = await q<{ value: string }>(`SELECT value FROM app_meta WHERE key = 'timers'`);
  let timers: TimerSettings = defaultTimers;
  try {
    if (t) timers = cleanTimers(JSON.parse(t.value));
  } catch {}
  return { rows, timers };
}

const fmtStart = (iso: Date | string) =>
  new Date(iso).toLocaleString("en-CA", { timeZone: "America/Toronto", weekday: "long", month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });

/** Every entry the site can write by itself right now. */
export async function autoEntries(): Promise<AutoEntry[]> {
  const { rows, timers } = await liveData();
  const out: AutoEntry[] = [];
  const add = (key: string, section: string, title: string, body: string, expires: string | null = null) =>
    out.push({ key, section, title, body: body.trim(), expires });

  add("about:name", "About the mandir", settings.fullName, `${settings.fullName}, a Hindu mandir and community centre in Brampton, Ontario.`);
  add("about:address", "About the mandir", "Address", settings.address);
  add("about:contact", "About the mandir", "Phone and email", `Reception: ${settings.phone}. General email: ${settings.email}. Volunteering: ${settings.volunteerEmail}. Donations: ${settings.donationsEmail}.`);
  add("about:hours", "About the mandir", "Opening hours", `Open every day, ${settings.hours.open} to ${settings.hours.close}.`);
  add("about:online", "About the mandir", "Live stream and updates", `Programs are streamed live on YouTube: ${settings.social.youtube}. Updates on the WhatsApp channel: ${settings.social.whatsapp}. Sundarkand WhatsApp group: ${settings.sundarkandWhatsapp}.`);

  add("about:sundarkand-path", "About the mandir", "Sundarkand Path text (read along)", `The Sundarkand Path can be read online in three languages. Always share all three links together: ${settings.sundarkandPdfs.map((p) => `${p.lang}: ${p.href}`).join(" | ")}.`);

  add("schedule:aarti", "Daily schedule", "Daily aarti", `Aarti every day: ${timers.aarti.map((a) => `${a.label} at ${fmtClock(a.time)}`).join(", ")}.`);
  for (const w of timers.weekly.filter((w) => w.on)) {
    add(`weekly:${slug(w.title)}`, "Weekly programs", w.title, join([`Every ${DAYS[w.dow]}, ${fmtClock(w.start)} to ${fmtClock(w.end)}`, weeklyPrograms.find((p) => p.title.toLowerCase() === w.title.toLowerCase())?.detail]) + ".");
  }
  for (const k of weeklyKatha) add(`katha:${slug(k.name)}`, "Weekly programs", k.name, `Every ${k.day}, ${k.time}. ${k.note}`);
  for (const c of community) add(`community:${slug(c.name)}`, "Weekly programs", c.name, c.note);
  for (const s of timers.series) {
    const upcoming = s.dates.filter((d) => d >= torontoToday());
    if (!upcoming.length) continue;
    const nice = upcoming.map((d) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-CA", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" }));
    add(`series:${slug(s.title)}`, "Weekly programs", s.title, `${fmtClock(s.start)} to ${fmtClock(s.end)} on these dates: ${nice.join(", ")}.`, upcoming.at(-1)!);
  }

  for (const r of rows) {
    const it = toItem(r);
    const section = r.kind === "event" ? "Upcoming events" : r.kind === "notice" ? "Announcements" : "Classes";
    const when = it.startsAt ? `${fmtStart(it.startsAt)}${it.when ? ` (${it.when})` : ""}` : it.when;
    const action = it.action ? `${it.action.label}: ${it.action.href.replace(/^mailto:/, "").replace(/^tel:/, "")}` : undefined;
    const fee = r.kind === "class" ? "Fees are not published; the office shares them on registration" : undefined;
    add(`item:${r.id}`, section, it.title, join([when, it.detail, action, fee]), r.hide_after);
  }

  for (const s of services) add(`service:${slug(s.name)}`, "Pujas and services", s.name, `${s.note} Booked by calling or emailing the office. Prices are not published.`);
  for (const h of halls)
    add(`hall:${slug(h.name)}`, "Halls", h.name, `${h.summary} Size ${h.specs.size} (${h.specs.area}), ceiling ${h.specs.ceiling}, stage: ${h.specs.stage}. Floor plan on the Halls page. Rates are not published.`);
  add("hall:amenities", "Halls", "Hall amenities", `${hallAmenities.join(", ")}.`);
  add("hall:booking", "Halls", "How to book a hall", "Fill out the booking form linked on the Halls page, call the office at 905-450-3451, or email info@trivenimandir.ca. The bookings team replies about availability and pricing.");
  add("hall:included", "Halls", "What a hall booking includes", "Included: venue rental, round tables set for 8 to 10 guests each, bridal room, podium on request. Add-ons: sound and video (in-house sound is required: 5 mics, 2 stage monitors, 8 main speakers; more can be added), three projector screens (bring a laptop with HDMI; hire the mandir operator or book a demo to show the stage camera), table cloths and chair covers, catering and utensils, the mandir's sound operator. Security is required for events over 100 guests, and paid police for high-risk events. A refundable security deposit applies.");
  add("hall:timings", "Halls", "Hall timings, setup and catering", "Events are booked in 5-hour slots, starting from 7 am, and every event ends by 8 pm. Decorators get up to 2 hours to set up: the evening before from 6 to 8 pm for morning events, or from 7 am for later events; longer setup costs extra unless the hall is free. Outside catering is allowed if strictly vegetarian with no alcohol; the mandir doesn't provide disposables or utensils for it. Three extra parking areas are within a 5-minute walk.");
  for (const f of festivals) add(`festival:${slug(f.name)}`, "Festivals", f.name, `${f.season}. ${f.line} Dates are announced on WhatsApp and the website.`);
  const stories = await q<{ slug: string; title: string; excerpt: string; event_date: string | null }>(
    `SELECT slug, title, excerpt, to_char(event_date, 'FMMonth FMDD, YYYY') AS event_date FROM stories WHERE published ORDER BY event_date DESC NULLS LAST LIMIT 40`,
  ).catch(() => []);
  for (const st of stories)
    add(`story:${st.slug}`, "Festivals", `Story: ${st.title}`, join([st.event_date, st.excerpt, `Read more at /stories/${st.slug}`]));
  add("visit:parking", "Visiting and parking", "Parking", "Park in the mandir lot first. When it's full, use David Suzuki School, Terramoto Park, McClure School (recommended) or the 8975 Chinguacousy Road plaza. Don't block driveways or fire routes.");
  add("giving:donate", "Giving", "Donations and sponsorship", `Donations and sponsoring a program for your family are arranged through the office (${settings.email} or ${settings.phone}). Amounts are not published.`);
  return out;
}

/**
 * Brings the automatic entries in line with the site. Entries an admin edited are left alone.
 * Runs after every content change, so nobody has to remember to update the AI.
 */
export async function syncKnowledge() {
  await ensureSchema();
  const entries = await autoEntries();
  const order = (s: string) => SECTIONS.indexOf(s as (typeof SECTIONS)[number]);
  const data = entries.map((e, i) => ({
    section: e.section,
    title: e.title.slice(0, 160),
    body: e.body.slice(0, 4000),
    key: e.key,
    sort: order(e.section) * 1000 + i,
    expires: e.expires,
  }));
  // one round trip for the lot
  await q(
    `INSERT INTO knowledge (section, title, body, auto_key, sort, expires_on)
     SELECT section, title, body, key, sort, expires::date FROM jsonb_to_recordset($1::jsonb)
       AS x(section text, title text, body text, key text, sort int, expires text)
     ON CONFLICT (auto_key) DO UPDATE SET section=EXCLUDED.section, title=EXCLUDED.title, body=EXCLUDED.body, sort=EXCLUDED.sort, expires_on=EXCLUDED.expires_on, updated_at=now()
     WHERE NOT knowledge.edited
       AND (knowledge.title, knowledge.body, knowledge.section, knowledge.sort, knowledge.expires_on)
           IS DISTINCT FROM (EXCLUDED.title, EXCLUDED.body, EXCLUDED.section, EXCLUDED.sort, EXCLUDED.expires_on)`,
    [JSON.stringify(data)],
  );
  // automatic entries whose source is gone (event deleted, program switched off) go too, unless edited
  await q(`DELETE FROM knowledge WHERE auto_key IS NOT NULL AND NOT edited AND NOT (auto_key = ANY($1::text[]))`, [entries.map((e) => e.key)]);
  return entries.map((e) => e.key);
}

/** What the assistant reads: every switched-on entry, grouped by section. */
// Once per server start (so after every deploy), bring the automatic entries up to date with the site's content.
let synced: Promise<unknown> | null = null;

export async function knowledgeText(): Promise<string> {
  if (!hasDb) return mandirKnowledge();
  try {
    await ensureSchema();
    synced ??= syncKnowledge().catch((e) => {
      synced = null;
      console.error("knowledge: sync failed", e);
    });
    await synced;
    let rows = await q<KnowledgeRow>(
      `SELECT * FROM knowledge WHERE enabled AND (expires_on IS NULL OR expires_on >= $1::date) ORDER BY sort, title`,
      [torontoToday()],
    );
    if (!rows.length) {
      await syncKnowledge();
      rows = await q<KnowledgeRow>(`SELECT * FROM knowledge WHERE enabled ORDER BY sort, title`);
    }
    if (!rows.length) return mandirKnowledge();
    const bySection = new Map<string, KnowledgeRow[]>();
    for (const r of rows) bySection.set(r.section, [...(bySection.get(r.section) ?? []), r]);
    const sections = [...bySection.keys()].sort((a, b) => rank(a) - rank(b));
    return sections
      .map((s) => [`## ${s}`, ...bySection.get(s)!.map((r) => `- ${r.title}: ${r.body}`)].join("\n"))
      .join("\n\n");
  } catch (e) {
    console.error("knowledge: using the built-in summary", e);
    return mandirKnowledge();
  }
}

const rank = (s: string) => {
  const i = SECTIONS.indexOf(s as (typeof SECTIONS)[number]);
  return i < 0 ? SECTIONS.length - 1 : i;
};
