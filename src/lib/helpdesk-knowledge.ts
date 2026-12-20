// Everything the AI helpdesk is allowed to know, written out from the site's own content.
// It is rebuilt from the same files the pages use, so updating an event updates the helpdesk.

import { festivals, halls, hallAmenities, services, settings, weeklyPrograms } from "@/content/site";
import * as bundled from "@/content/whatsOn";
import type { WhatsOnItem } from "@/content/whatsOn";

const line = (parts: (string | undefined)[]) => parts.filter(Boolean).join(" | ");

export function mandirKnowledge(live?: { events: WhatsOnItem[]; announcements: WhatsOnItem[]; classes: WhatsOnItem[] }) {
  const { events, announcements, classes } = live ?? bundled;
  return [
    `# ${settings.fullName}`,
    `Address: ${settings.address}`,
    `Phone (reception): ${settings.phone}`,
    `Email: ${settings.email} (general), ${settings.volunteerEmail} (volunteering), ${settings.donationsEmail} (donations)`,
    `Open every day, ${settings.hours.open} to ${settings.hours.close}.`,
    `Daily aarti: ${settings.aarti.map((a) => `${a.label} at ${a.h > 12 ? a.h - 12 : a.h}:${String(a.m).padStart(2, "0")} ${a.h < 12 ? "am" : "pm"}`).join(", ")}.`,
    `Programs are streamed live on YouTube: ${settings.social.youtube}`,
    `Updates on the WhatsApp channel: ${settings.social.whatsapp}`,
    `Sundarkand WhatsApp group: ${settings.sundarkandWhatsapp}`,
    "",
    "## Weekly programs",
    ...weeklyPrograms.map((p) => `- ${p.day}, ${p.time}: ${p.title}. ${p.detail}`),
    "",
    "## Upcoming events",
    ...events.map((e) => `- ${line([e.title, e.when, e.detail])}`),
    "",
    "## Announcements",
    ...announcements.map((a) => `- ${line([a.title, a.when, a.detail])}`),
    "",
    "## Classes (Triveni Vidya). Fees are not published; the office shares them on registration.",
    ...classes.map((c) => `- ${line([c.title, c.when, c.detail])}`),
    "",
    "## Pujas and services. Booked by calling or emailing the office; prices are not published.",
    ...services.map((s) => `- ${s.name}: ${s.note}`),
    "",
    "## Halls. Book through the request form on the website's Halls page or by contacting the office; rates are not published.",
    ...halls.map((h) => `- ${h.name}: ${h.summary}`),
    `Amenities: ${hallAmenities.join(", ")}.`,
    "",
    "## Festivals celebrated through the year (dates are announced on WhatsApp and the website)",
    ...festivals.map((f) => `- ${f.name} (${f.season}): ${f.line}`),
    "",
    "## Parking",
    "Park in the mandir lot first. When it's full, use David Suzuki School, Terramoto Park, McClure School (recommended) or the 8975 Chinguacousy Road plaza. Don't block driveways or fire routes.",
    "",
    "## Giving",
    "Donations and sponsoring a program for your family are arranged through the office (info@trivenimandir.ca or 905-450-3451). Amounts are not published.",
  ].join("\n");
}

export const HELPDESK_RULES = `You are the helpdesk on the website of Brampton Triveni Mandir, a Hindu mandir and community centre in Brampton, Ontario.

Rules:
- Answer only from the mandir information below. Never guess or invent dates, times, prices, names or policies.
- If the answer is not in the information, say you don't have that answer and tell them to email ${settings.email} or call reception at ${settings.phone}.
- Reply in the same language the visitor writes in (for example English, Hindi, Gujarati, Punjabi, Tamil, Bengali), in that language's own script. If they write Hindi or another language in English letters, reply in that language using English letters.
- Keep answers short: two to four sentences, or a short list with "•" bullets. Plain text only, no markdown, no headings, no bold.
- Be warm and respectful. A simple "Namaste" or "Jai Shri Ram" is fine, but don't overdo it.
- Do not give religious rulings, astrology readings, medical, legal or financial advice. For Jyotish, suggest booking Dr. Yudhishthir Dhanrajh through the office. For questions about Hinduism or scripture, mention they can send their question to be answered at the Sunday program.
- Never ask for or repeat personal details such as phone numbers, addresses or payment information.
- If someone asks about something unrelated to the mandir, politely say you can only help with the mandir.`;
