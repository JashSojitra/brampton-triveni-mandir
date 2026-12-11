// What's on: the three carousels the site is mostly used for.
// Taken from the flyers on the current site (Dec 2026). Each item keeps its image's real
// width and height so tall, square and wide flyers all sit in the strip without cropping.
// When Sanity is added this becomes a "whatsOn" document type the office edits directly.

import { settings } from "./site";

export type WhatsOnItem = {
  title: string;
  when?: string;
  detail?: string;
  tag?: string;
  image: string;
  w: number;
  h: number;
  action?: { label: string; href: string };
};

const call = { label: `Call ${settings.phone}`, href: settings.phoneHref };
const register = { label: "Register by email", href: `mailto:${settings.email}?subject=Class%20registration` };

export const events: WhatsOnItem[] = [
  {
    title: "New murti inauguration: Tirupati Balaji",
    when: "Rescheduled to winter",
    detail: "The inauguration of the new Tirupati Balaji murti has moved to the winter. The new date will be announced here and on WhatsApp.",
    tag: "Rescheduled",
    image: "/img/flyers/tirupati-balaji.webp",
    w: 934,
    h: 1400,
    action: { label: "Get the new date on WhatsApp", href: settings.social.whatsapp },
  },
  {
    title: "Sundarkand Path",
    when: "Every month",
    detail: "The whole hall chants Sundarkand together, with puja for sponsoring families and bhojan for everyone.",
    tag: "Monthly",
    image: "/img/sundarkand-hanuman.webp",
    w: 1600,
    h: 1600,
    action: { label: "Join the Sundarkand group", href: settings.sundarkandWhatsapp },
  },
  {
    title: "108 Hanuman Chalisa Jaap",
    when: "Morning session",
    detail: "A morning of 108 recitations of the Hanuman Chalisa together at the mandir.",
    image: "/img/flyers/hanuman-chalisa-jaap.webp",
    w: 1280,
    h: 720,
    action: { label: "Watch on YouTube", href: settings.social.youtube },
  },
  {
    title: "Bhajan jamming",
    when: "Dates on the WhatsApp channel",
    detail: "An open night of bhajans with harmonium, dholak and tabla. Sing along or bring an instrument.",
    image: "/img/bhajan-musicians.webp",
    w: 1600,
    h: 1600,
    action: { label: "Get the next date", href: settings.social.whatsapp },
  },
  {
    title: "Sunday satsang",
    when: "Sundays, 9:30 to 11:30 am",
    detail: "Puja, kirtan, pravachan, bhog and aarti, then bhojan together.",
    tag: "Weekly",
    image: "/img/festival-crowd-2.webp",
    w: 2000,
    h: 1500,
  },
];

export const classes: WhatsOnItem[] = [
  {
    title: "Baal Shiksha 2026–2027",
    when: "Registration open",
    detail: "Registration $200, textbook $20, mandatory uniform $40. Register at reception, by email or by phone.",
    tag: "Children",
    image: "/img/flyers/baal-shiksha-registration.webp",
    w: 933,
    h: 1400,
    action: call,
  },
  {
    title: "Kathak class",
    when: "Sundays, 3 to 4:30 pm",
    detail: "Taught by Panwar Music and Dance. Beginners welcome.",
    tag: "Dance",
    image: "/img/flyers/kathak.webp",
    w: 989,
    h: 1400,
    action: register,
  },
  {
    title: "English class",
    when: "Thursdays, 6 to 6:45 pm",
    detail: "Free. Improve your reading, writing and speaking. Classes begin as soon as enough people register.",
    tag: "Language",
    image: "/img/flyers/english.webp",
    w: 1080,
    h: 1080,
    action: register,
  },
  {
    title: "Guitar classes",
    when: "Wednesdays, 6 to 7 pm or 7 to 8 pm",
    detail: "$30 an hour with Anand Ji. Bring your own guitar.",
    tag: "Music",
    image: "/img/flyers/guitar.webp",
    w: 1082,
    h: 1400,
    action: register,
  },
  {
    title: "Violin class",
    when: "Tuesdays, 6 to 7 pm or 7 to 8 pm",
    detail: "$25 a class with Anand Ramachandran Ji. Classes begin once minimum enrolment is reached.",
    tag: "Music",
    image: "/img/flyers/violin.webp",
    w: 1081,
    h: 1400,
    action: register,
  },
  {
    title: "Sitar class",
    when: "Wednesdays, 7:30 to 8:30 pm",
    detail: "$25 a class with Rajesh Sant Ji. Cash or e-transfer.",
    tag: "Music",
    image: "/img/flyers/sitar.webp",
    w: 1081,
    h: 1400,
    action: register,
  },
  {
    title: "Coding and robotics",
    when: "Ages 7 to 14",
    detail: "STEAM classes with LEGO robotics and coding, now accepting registrations.",
    tag: "STEAM",
    image: "/img/flyers/coding-robotics.webp",
    w: 830,
    h: 535,
    action: register,
  },
  {
    title: "Sanskrit, level 1",
    when: "Saturdays, 10 to 11 am",
    detail: "$40 a month.",
    tag: "Language",
    image: "/img/flyers/sanskrit.webp",
    w: 1083,
    h: 1400,
    action: register,
  },
  {
    title: "Meditation classes",
    when: "Fridays, 7 to 8 pm",
    detail: "$20 a month. Meditation, pranayama and yoga. Bring a yoga mat, blanket and a pillow if you wish.",
    tag: "Wellbeing",
    image: "/img/flyers/meditation.webp",
    w: 1081,
    h: 1400,
    action: register,
  },
];

export const announcements: WhatsOnItem[] = [
  {
    title: "Ask a question with Yudhishthir Ji",
    when: "Answered on Sundays",
    detail: "Have a question about Hinduism, spirituality, our scriptures or traditions? Send it in and it will be answered during the weekly Sunday program.",
    image: "/img/flyers/ask-a-question.webp",
    w: 933,
    h: 1400,
    action: { label: "Email your question", href: `mailto:${settings.email}?subject=Question%20for%20Yudhishthir%20Ji` },
  },
  {
    title: "Parking guide",
    when: "When the lot is full",
    detail: "Extra parking at David Suzuki School, Terramoto Park, McClure School (recommended) and the 8975 Chinguacousy Road plaza. Please don't block driveways or fire routes.",
    image: "/img/flyers/parking-guide.webp",
    w: 1081,
    h: 1400,
    action: { label: "See parking on the Visit page", href: "/visit#parking" },
  },
  {
    title: "Watch every program live",
    when: "On YouTube",
    detail: "Programs are streamed live and can be rewatched any time on the mandir's YouTube channel.",
    image: "/img/flyers/watch-live.webp",
    w: 1366,
    h: 487,
    action: { label: "Open YouTube", href: settings.social.youtube },
  },
  {
    title: "Two years of Triveni Mandir",
    when: "Watch the video",
    detail: "Devotees share what the mandir has meant to them.",
    image: "/img/flyers/two-years.webp",
    w: 1280,
    h: 720,
    action: { label: "Watch on YouTube", href: settings.social.youtube },
  },
];
