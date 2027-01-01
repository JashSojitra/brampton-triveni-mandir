import "server-only";
import QRCode from "qrcode";
import { cacheLife, cacheTag } from "next/cache";
import { getTimers, getTvConfig, getWhatsOn } from "./content";
import type { TvConfig } from "@/content/tv";
import { withClassForm } from "@/content/whatsOn";
import { settings } from "@/content/site";
import type { WhatsOnItem } from "@/content/whatsOn";
import type { TimerSettings } from "@/content/timers";

export type TvData = {
  events: WhatsOnItem[];
  notices: WhatsOnItem[];
  classes: WhatsOnItem[];
  timers: TimerSettings;
  config: TvConfig;
  /** link -> QR code as an SVG string */
  qr: Record<string, string>;
  at: number;
};

const SITE = "https://bramptontrivenimandir.com";
const abs = (h: string) => (h.startsWith("/") ? SITE + h : h);

/** Links printed on the TV as QR codes. Phone and email links can't be scanned into anything useful, so those fall back to a page. */
export function tvLink(item: WhatsOnItem, fallback: string) {
  const h = item.action?.href;
  return h && /^(https?:|\/)/.test(h) ? abs(h) : abs(fallback);
}

export const TV_LINKS = {
  site: `${SITE}/?utm_source=tv`,
  whatsapp: settings.social.whatsapp,
  volunteerForm: settings.volunteerForm,
  volunteerChannel: settings.social.whatsappVolunteers,
  classForm: settings.classForm,
  hallForm: settings.hallBookingForm,
  events: `${SITE}/events`,
  musicForm: "https://docs.google.com/forms/d/e/1FAIpQLSczE7BN0t_HCQmT_Y1z6W5b1c3GgsEj4BwbRxfuxpoWosB-SQ/viewform",
  steam: "https://inspirely.education/collections/triveni-mandir-steam-program-for-children",
  sundarkandEn: settings.sundarkandPdfs[0].href,
  sundarkandHi: settings.sundarkandPdfs[1].href,
  sundarkandGu: settings.sundarkandPdfs[2].href,
  learn: `${SITE}/learn`,
};

async function qrSvg(text: string) {
  return QRCode.toString(text, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#0c2433", light: "#00000000" } });
}

export async function getTvData(): Promise<TvData> {
  "use cache";
  cacheTag("tv", "whats-on", "timers");
  cacheLife("minutes");
  const [{ events, announcements, classes: raw }, timers, config] = await Promise.all([getWhatsOn(), getTimers(), getTvConfig()]);
  const classes = raw.map(withClassForm);
  const links = new Set<string>(Object.values(TV_LINKS));
  [...events, ...announcements].forEach((e) => links.add(tvLink(e, "/events")));
  classes.forEach((c) => links.add(tvLink(c, "/learn")));
  const qr: Record<string, string> = {};
  await Promise.all([...links].map(async (l) => (qr[l] = await qrSvg(l))));
  return { events, notices: announcements, classes, timers, config, qr, at: Date.now() };
}
