// What's on: the three carousels the site is mostly used for.
// Taken from the mandir's current flyers (Dec 2026). Each item keeps its image's real
// width and height so tall, square and wide flyers all sit in the strip without cropping.
// This is the starting content. Once the database is connected, the admin dashboard (/admin)
// copies it in on first run and the office edits it there; the site then reads the database.

import { settings } from "./site";

export type WhatsOnItem = {
  id?: string;
  title: string;
  when?: string;
  detail?: string;
  tag?: string;
  image: string;
  w: number;
  h: number;
  action?: { label: string; href: string };
  /** When it happens (ISO, Toronto time). Feeds the "next at the mandir" timer. */
  startsAt?: string;
  endsAt?: string;
  /** Last day to show it (YYYY-MM-DD); it comes down on its own after this. */
  hideAfter?: string;
};

const call = { label: `Call ${settings.phone}`, href: settings.phoneHref };
const register = { label: "Register online", href: settings.classForm };

/** Classes register through the office's Google Form. A card still pointing at the office email or phone
 *  gets the form instead; a teacher's own link (e.g. Bollywood fitness with Garima) is kept. */
export const classForm = { label: "Register online", href: settings.classForm };
export function withClassForm(it: WhatsOnItem): WhatsOnItem {
  const h = it.action?.href ?? "";
  const office = !h || h.startsWith(`mailto:${settings.email}`) || h === settings.phoneHref || h.includes("forms.gle/8kGJLtxztRcrSFWo9");
  return office ? { ...it, action: classForm } : it;
}
const yajman = { label: "Become a yajman", href: `mailto:${settings.email}?subject=Yajman` };
const F = "/img/flyers/2027";

export const events: WhatsOnItem[] = [
  {
    title: "Annapurna Jayanti",
    when: "Wednesday, December 23, 6 to 8 pm",
    detail: "Annapurna Jayanti and the Purnima program: puja, kirtan, pravachan, bhog and aarti, then bhojan.",
    tag: "Purnima",
    image: `${F}/annapurna-jayanti.webp`,
    w: 1281,
    h: 1600,
    action: { label: "Sponsor or ask about it", href: `mailto:${settings.email}?subject=Annapurna%20Jayanti` },
    startsAt: "2026-12-23T18:00:00-05:00",
    endsAt: "2026-12-23T20:00:00-05:00",
    hideAfter: "2026-12-23",
  },
  {
    title: "Sundarkand Path",
    when: "Friday, January 1. Puja 4 pm, path 5 to 7 pm",
    detail: "The first Sundarkand Path of the year. Puja at 4 pm, then the path from 5 to 7 pm.",
    tag: "First of the year",
    image: `${F}/sundarkand-jan-1.webp`,
    w: 1086,
    h: 1448,
    action: yajman,
    startsAt: "2027-01-01T16:00:00-05:00",
    endsAt: "2027-01-01T19:00:00-05:00",
    hideAfter: "2027-01-01",
  },
  {
    title: "Bhajan Jam",
    when: "Saturday, January 9, 6 to 8 pm",
    detail: "The first Bhajan Jam of the year, led by Gauri Madhurie, with a full band. Register to save your spot.",
    tag: "Featured",
    image: `${F}/bhajan-jam.webp`,
    w: 1200,
    h: 1600,
    action: { label: "Register by email", href: `mailto:${settings.email}?subject=Bhajan%20Jam%20registration` },
    startsAt: "2027-01-09T18:00:00-05:00",
    endsAt: "2027-01-09T20:00:00-05:00",
    hideAfter: "2027-01-09",
  },
  {
    title: "Mata Ki Chowki",
    when: "Sunday, January 17, 5 to 7 pm",
    detail: "The first Mata Ki Chowki of the year: bhajans for Mata Rani, aarti and bhojan.",
    tag: "First of the year",
    image: `${F}/mata-ki-chowki.webp`,
    w: 1122,
    h: 1402,
    action: yajman,
    startsAt: "2027-01-17T17:00:00-05:00",
    endsAt: "2027-01-17T19:00:00-05:00",
    hideAfter: "2027-01-17",
  },
  {
    title: "Sri Balaji Prana Prathishta",
    when: "Fri, Feb 12, 5 to 9:30 pm and Sat, Feb 13, 6 am to 1 pm",
    detail: "Welcoming the new Sri Balaji murti: Ganapathi puja, Vastu Shanti and homam, Yennai Kappu and Adhivasam.",
    tag: "New murti",
    image: `${F}/balaji-prana-prathishta.webp`,
    w: 1122,
    h: 1402,
    action: { label: "Ask about sponsoring", href: `mailto:${settings.email}?subject=Balaji%20Prana%20Prathishta` },
    startsAt: "2027-02-12T17:00:00-05:00",
    endsAt: "2027-02-12T21:30:00-05:00",
    hideAfter: "2027-02-13",
  },
];

export const announcements: WhatsOnItem[] = [
  {
    title: "Sundarkand Path 2027 schedule",
    when: "One Sundarkand Path every month",
    detail: "Jan 1, Feb 27, Mar 13, Apr 20 (Hanuman Jayanti), May 15, Jun 26, Jul 24, Aug 21, Sep 18, Oct 27, Nov 13 and Dec 11.",
    tag: "2027",
    image: `${F}/sundarkand-2027.webp`,
    w: 1086,
    h: 1448,
    action: yajman,
  },
  {
    title: "Sundarkand Path PDF",
    when: "English, Hindi and Gujarati",
    detail: "Scan a code on the flyer to open the Sundarkand Path in English, Hindi or Gujarati and follow along.",
    tag: "Read along",
    image: `${F}/sundarkand-pdf.webp`,
    w: 1200,
    h: 1600,
  },
  {
    title: "Book drive",
    when: "Bring your books to the mandir",
    detail: "English books only. New or used novels, textbooks and more are welcome.",
    tag: "Notice",
    image: `${F}/book-drive.webp`,
    w: 1086,
    h: 1448,
    action: { label: "Ask the office", href: `mailto:${settings.email}?subject=Book%20drive` },
  },
  {
    title: "Parking guide",
    when: "When the mandir lot is full",
    detail: "Extra parking at David Suzuki School, Terramoto Park, McClure School (recommended) and the 8975 Chinguacousy Road plaza. Please don't park in fire routes or block driveways.",
    tag: "Notice",
    image: `${F}/parking-guide.webp`,
    w: 1236,
    h: 1600,
    action: { label: "See parking on the Visit page", href: "/visit#parking" },
  },
];

export const classes: WhatsOnItem[] = [
  {
    title: "Kathak class",
    when: "Sundays, 3 to 4:30 pm",
    detail: "Kathak with Panwar Music and Dance. Beginners welcome.",
    tag: "Dance",
    image: `${F}/kathak.webp`,
    w: 1054,
    h: 1492,
    action: register,
  },
  {
    title: "Violin class",
    when: "Tuesdays, 6 to 7 pm or 7 to 8 pm",
    detail: "With Anand Ramachandran Ji. Classes begin once enough students register, so sign up early.",
    tag: "Music",
    image: `${F}/violin.webp`,
    w: 1236,
    h: 1600,
    action: register,
  },
  {
    title: "BollyZoomba",
    when: "Tuesdays, 6 pm",
    detail: "45 minutes of dance fitness to popular Bollywood beats. All ages welcome, no dance experience needed. Register with Garima at 403-689-9555.",
    tag: "Wellness",
    image: `${F}/bollyzoomba.webp`,
    w: 1122,
    h: 1402,
    action: { label: "Call Garima", href: "tel:+14036899555" },
  },
  {
    title: "Guitar classes",
    when: "Wednesdays, 6 to 7 pm or 7 to 8 pm",
    detail: "With Anand Ji. Students bring their own guitar.",
    tag: "Music",
    image: `${F}/guitar.webp`,
    w: 1237,
    h: 1600,
    action: register,
  },
  {
    title: "Sitar class",
    when: "Wednesdays, 7:30 to 8:30 pm",
    detail: "With Rajesh Sant Ji.",
    tag: "Music",
    image: `${F}/sitar.webp`,
    w: 1236,
    h: 1600,
    action: register,
  },
  {
    title: "English class",
    when: "Thursdays, 6 to 6:45 pm",
    detail: "A free weekly class to improve reading, writing and speaking. Starts once enough people register.",
    tag: "Language",
    image: `${F}/english.webp`,
    w: 1080,
    h: 1080,
    action: register,
  },
  {
    title: "Meditation classes",
    when: "Fridays, 7 to 8 pm",
    detail: "Led by Preeti, an experienced meditation, pranayama and yoga instructor. Bring a yoga mat, blanket and pillow if you wish.",
    tag: "Wellness",
    image: `${F}/meditation.webp`,
    w: 1236,
    h: 1600,
    action: register,
  },
  {
    title: "Sanskrit class, level 1",
    when: "Saturdays, 10 to 11 am",
    detail: "Beginner Sanskrit, one hour each Saturday morning.",
    tag: "Language",
    image: `${F}/sanskrit-level-1.webp`,
    w: 1103,
    h: 1426,
    action: register,
  },
  {
    title: "Baal Shiksha 2026 to 2027",
    when: "Saturdays, September to June",
    detail: "The children's school calendar. Winter break Dec 19 to Jan 2; no class Mar 6 (Mahashivratri) or Mar 20 (Holi weekend). Graduation and recital on June 19.",
    tag: "Children",
    image: `${F}/baal-shiksha-calendar.webp`,
    w: 1024,
    h: 1536,
    action: register,
  },
];

// The featured-event popup. Edited in the admin dashboard once the database is connected.
export type FeaturedPopup = {
  id?: string;
  /** "event": flyer, date and a Register button (usually a Google Form). "announcement": a message, no button. */
  kind: "event" | "announcement";
  title: string;
  when: string;
  detail: string;
  image: string;
  w: number;
  h: number;
  cta: { label: string; href: string };
  /** YYYY-MM-DD, Toronto time; empty means no limit */
  startsOn: string;
  endsOn: string;
  version?: string;
};

export const featuredPopup: FeaturedPopup = {
  kind: "event",
  title: "Bhajan Jam",
  when: "Saturday, January 9, 6 to 8 pm at the mandir",
  detail: "The first Bhajan Jam of the year, led by Gauri Madhurie with a full band. Register to save your spot.",
  image: "/img/flyers/2027/bhajan-jam.webp",
  w: 1200,
  h: 1600,
  cta: { label: "Register by email", href: `mailto:${settings.email}?subject=Bhajan%20Jam%20registration` },
  startsOn: "",
  endsOn: "2027-01-09",
};

// Monthly Sundarkand Path dates from the 2027 schedule flyer: the starting list for /admin/timers.
// The flyer gives no time, so it starts at 5 to 7 pm; edit both on the Timers page.
export const sundarkand2027 = ["02-27", "03-13", "04-20", "05-15", "06-26", "07-24", "08-21", "09-18", "10-27", "11-13", "12-11"];
