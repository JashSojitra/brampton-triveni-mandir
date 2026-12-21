// Every photo and graphic on the public site that admins can swap from the dashboard.
// One file can show in several places; replacing it changes all of them.
// Flyers and the popup are edited on their own pages, so they are not listed here.

export type ImageSlot = {
  src: string;
  label: string;
  where: string[];
  /** Extra guidance shown on the card, e.g. for cut-out layers. */
  note?: string;
};

export type ImageGroup = { id: string; title: string; slots: ImageSlot[] };

export const imageGroups: ImageGroup[] = [
  {
    id: "brand",
    title: "Logo",
    slots: [
      { src: "/img/seal-colour.png", label: "Logo (colour)", where: ["Header"], note: "Square PNG with a see-through background." },
      { src: "/img/seal-white.png", label: "Logo (white)", where: ["Footer", "Loading screen", "Page not found"], note: "Square PNG with a see-through background." },
    ],
  },
  {
    id: "opening",
    title: "Home page opening",
    slots: [
      { src: "/img/approach/back.webp", label: "Sky and land", where: ["Home opening scene", "Loading screen"], note: "Wide landscape, about 16:9." },
      { src: "/img/approach/mandir.webp", label: "Mandir building cut-out", where: ["Home opening scene"], note: "Needs a see-through background (PNG or WebP)." },
      { src: "/img/approach/fore.webp", label: "Foreground strip", where: ["Home opening scene"], note: "A thin, wide strip with a see-through top." },
      { src: "/img/festival-crowd-2.webp", label: "Full hall", where: ["Home opening, last frame", "Sunday satsang card", "Mata Ji Chowki tile", "Our story, Saundaryam photos", "Home photo strip", "Gallery backup photos"] },
    ],
  },
  {
    id: "programs",
    title: "Weekly programs and highlights",
    slots: [
      { src: "/img/aarti-murtis.webp", label: "Aarti before the murtis", where: ["Shiva puja card", "Our story, Saundaryam photos", "Home photo strip", "Gallery backup photos"] },
      { src: "/img/katha-crowd.webp", label: "Devotees in the hall", where: ["Hanuman puja card", "Our story, Saundaryam photos", "Home photo strip", "Gallery backup photos"] },
      { src: "/img/puja-closeup.webp", label: "Puja close-up", where: ["Navgraha puja card", "Pujas and sanskars tile", "Home services", "Home photo strip", "Gallery backup photos"] },
      { src: "/img/dancers-murtis.webp", label: "Dance before the murtis", where: ["Full moon program card", "Classes tile", "Learn page header", "Our story, Saundaryam photos", "Home photo strip", "Gallery backup photos"] },
      { src: "/img/sundarkand-hanuman.webp", label: "Sundarkand, Hanuman ji", where: ["Sundarkand Path highlight", "Home photo strip"] },
      { src: "/img/sundarkand-crowd-2.webp", label: "Sundarkand crowd", where: ["Sundarkand Path highlight", "Events page header"] },
      { src: "/img/sundarkand-hall.webp", label: "Sundarkand in the hall", where: ["Sundarkand Path highlight"] },
      { src: "/img/sundarkand-crowd.webp", label: "Sundarkand gathering", where: ["Sponsor a program tile", "Home photo strip"] },
      { src: "/img/bhajan-musicians.webp", label: "Bhajan musicians", where: ["Bhajan jamming highlight", "Home photo strip"] },
      { src: "/img/bhajan-crowd.webp", label: "Bhajan crowd", where: ["Bhajan jamming highlight"] },
    ],
  },
  {
    id: "katha",
    title: "Weekly katha",
    slots: [
      { src: "/img/katha/sunday.webp", label: "Sunday, Bhagwat Puran Katha", where: ["Home weekly programs", "Events page, Every week"] },
      { src: "/img/katha/monday.webp", label: "Monday, Maha Shiv Puran Katha", where: ["Home weekly programs", "Events page, Every week"] },
      { src: "/img/katha/tuesday.webp", label: "Tuesday, Ramayan Katha", where: ["Home weekly programs", "Events page, Every week"] },
    ],
  },
  {
    id: "community",
    title: "Community and volunteering",
    slots: [
      { src: "/img/seniors-sunday.webp", label: "Seniors Sunday program", where: ["Community gatherings, Events page"] },
      { src: "/img/sewa-volunteers.webp", label: "Sewa volunteers", where: ["Annadaanam card", "Get involved page header", "Home photo strip", "Gallery backup photos"] },
      { src: "/img/music-night.webp", label: "Student show", where: ["Student shows card", "Home photo strip", "Gallery backup photos"] },
      { src: "/img/hall-event.webp", label: "Workshop in the hall", where: ["Home photo strip", "Gallery backup photos"] },
      { src: "/img/hall-audience.webp", label: "Audience", where: ["Cultural shows (halls)"] },
      { src: "/img/festival-crowd.webp", label: "Festival crowd", where: ["Home story", "Our story", "Gallery page header", "Home photo strip", "Gallery backup photos"] },
    ],
  },
  {
    id: "halls",
    title: "Halls",
    slots: [
      { src: "/img/kailash-mandap.webp", label: "Hall Kailash, mandap", where: ["Hall Kailash photos", "Halls page header", "Services page"] },
      { src: "/img/kailash-dinner.webp", label: "Hall Kailash, dinner", where: ["Hall Kailash photos"] },
      { src: "/img/kailash-roses.webp", label: "Hall Kailash, roses", where: ["Hall Kailash photos"] },
      { src: "/img/vaikunth-wedding.webp", label: "Hall Vaikunth, wedding", where: ["Hall Vaikunth photos"] },
      { src: "/img/hall-flower-arch.webp", label: "Flower arch", where: ["Hall Vaikunth photos", "Book a hall tile", "Home photo strip", "Gallery backup photos"] },
      { src: "/img/vaikunth-stage.webp", label: "Hall Vaikunth, stage", where: ["Hall Vaikunth photos"] },
      { src: "/img/vaikunth-mandap.webp", label: "Hall Vaikunth, mandap", where: ["Weddings (halls)", "Vivah Sanskar tile", "Services page", "Home photo strip"] },
      { src: "/img/hall-reception.webp", label: "Reception setup", where: ["Receptions (halls)"] },
      { src: "/img/hall-green-arch.webp", label: "Green arch", where: ["Birthdays and baby showers (halls)"] },
      { src: "/img/hall-dining.webp", label: "Dining setup", where: ["Community dinners (halls)"] },
    ],
  },
  {
    id: "story",
    title: "Our story and people",
    slots: [
      { src: "/img/pandit-munesh.webp", label: "Pandit Munesh Dhanrajh", where: ["Our spiritual leaders"] },
      { src: "/img/dr-yudhishthir.webp", label: "Dr. Yudhishthir Dhanrajh", where: ["Our spiritual leaders", "Jyotish tile"] },
      { src: "/img/bartica-river.webp", label: "Bartica river", where: ["Home story", "Our story"] },
      { src: "/img/prayag-sunrise.webp", label: "Prayag at sunrise", where: ["Home story", "Our story"] },
      { src: "/img/prayag-sunset.webp", label: "Prayag at sunset", where: ["Our story page header"] },
      { src: "/img/approach/aerial.webp", label: "Aerial view of the mandir", where: ["Visit page header"] },
    ],
  },
  {
    id: "shiva",
    title: "50 ft Shiva murti",
    slots: [
      { src: "/img/shiva/haridwar-inspiration.webp", label: "Haridwar inspiration", where: ["Shiva murti timeline"] },
      { src: "/img/shiva/raising-1.webp", label: "Raising, scaffolding", where: ["Shiva murti timeline"] },
      { src: "/img/shiva/raising-2.webp", label: "On its base", where: ["Shiva murti timeline"] },
      { src: "/img/shiva/painting.webp", label: "Being painted", where: ["Shiva murti timeline"] },
      { src: "/img/shiva/inauguration.webp", label: "Inauguration", where: ["Shiva murti timeline", "Finished murti photos"] },
      { src: "/img/shiva/finished-day.webp", label: "Finished, daytime", where: ["Finished murti photos"] },
      { src: "/img/shiva/finished-night.webp", label: "Finished, at night", where: ["Finished murti photos"] },
      { src: "/img/shiva-murti.webp", label: "By the river", where: ["Finished murti photos"] },
    ],
  },
];

export const imageSlots = imageGroups.flatMap((g) => g.slots);
export const isImageSlot = (src: string) => imageSlots.some((s) => s.src === src);
