// Every photo on the public site that admins can swap from the dashboard.
// Each placement has its own file, so replacing one changes only that spot.
// Flyers and the popup are edited on their own pages.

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
      { src: "/img/approach/back.webp", label: "Sky and land", where: ["Home opening scene"], note: "Wide landscape, about 16:9." },
      { src: "/img/approach/mandir.webp", label: "Mandir building cut-out", where: ["Home opening scene"], note: "Needs a see-through background (PNG or WebP)." },
      { src: "/img/approach/fore.webp", label: "Foreground strip", where: ["Home opening scene"], note: "A thin, wide strip with a see-through top." },
      { src: "/img/p/opening-hall-kirtan.webp", label: "The hall during kirtan, seen through the window", where: ["Home opening, after the zoom"] },
    ],
  },
  {
    id: "festivals",
    title: "Festivals (Events page)",
    slots: [
      { src: "/img/festivals/maha-shivratri.webp", label: "Maha Shivratri", where: ["Festivals through the year"] },
      { src: "/img/festivals/holi-mela.webp", label: "Holi Mela", where: ["Festivals through the year"] },
      { src: "/img/festivals/chaitra-navratri.webp", label: "Chaitra Navratri and Ram Navami", where: ["Festivals through the year"] },
      { src: "/img/festivals/shravan-mondays.webp", label: "Shravan Mondays", where: ["Festivals through the year"] },
      { src: "/img/festivals/janmashtami.webp", label: "Janmashtami", where: ["Festivals through the year"] },
      { src: "/img/festivals/ganesh-chaturthi.webp", label: "Ganesh Chaturthi and Visarjan Mela", where: ["Festivals through the year"] },
      { src: "/img/festivals/sharad-navratri.webp", label: "Sharad Navratri", where: ["Festivals through the year"] },
      { src: "/img/festivals/old-years-night.webp", label: "Old Year's Night", where: ["Festivals through the year"] },
    ],
  },
  {
    id: "katha",
    title: "Weekly katha (Home page)",
    slots: [
      { src: "/img/katha/sunday.webp", label: "Sunday, Bhagwat Puran Katha", where: ["Home, Every week at the mandir"] },
      { src: "/img/katha/monday.webp", label: "Monday, Maha Shiv Puran Katha", where: ["Home, Every week at the mandir"] },
      { src: "/img/katha/tuesday.webp", label: "Tuesday, Ramayan Katha", where: ["Home, Every week at the mandir"] },
    ],
  },
  {
    id: "page-headers",
    title: "Page headers",
    slots: [
      { src: "/img/approach/aerial.webp", label: "Visit page", where: ["Visit page header"] },
      { src: "/img/p/header-events-page.webp", label: "Events page", where: ["Page headers"] },
      { src: "/img/p/header-gallery-page.webp", label: "Gallery page", where: ["Page headers"] },
      { src: "/img/p/header-get-involved-page.webp", label: "Get involved page", where: ["Page headers"] },
      { src: "/img/p/header-halls-page.webp", label: "Halls page", where: ["Page headers"] },
      { src: "/img/p/header-learn-page.webp", label: "Learn page", where: ["Page headers"] },
      { src: "/img/p/header-our-story-page.webp", label: "Our story page", where: ["Page headers"] },
      { src: "/img/p/header-services-page.webp", label: "Services page", where: ["Page headers"] },
    ],
  },
  {
    id: "photo-strip-home-page",
    title: "Photo strip (Home page)",
    slots: [
      { src: "/img/p/strip-row-1-photo-1.webp", label: "Row 1, photo 1", where: ["Photo strip (Home page)"] },
      { src: "/img/p/strip-row-1-photo-2.webp", label: "Row 1, photo 2", where: ["Photo strip (Home page)"] },
      { src: "/img/p/strip-row-1-photo-3.webp", label: "Row 1, photo 3", where: ["Photo strip (Home page)"] },
      { src: "/img/p/strip-row-1-photo-4.webp", label: "Row 1, photo 4", where: ["Photo strip (Home page)"] },
      { src: "/img/p/strip-row-1-photo-5.webp", label: "Row 1, photo 5", where: ["Photo strip (Home page)"] },
      { src: "/img/p/strip-row-1-photo-6.webp", label: "Row 1, photo 6", where: ["Photo strip (Home page)"] },
      { src: "/img/p/strip-row-1-photo-7.webp", label: "Row 1, photo 7", where: ["Photo strip (Home page)"] },
      { src: "/img/p/strip-row-2-photo-1.webp", label: "Row 2, photo 1", where: ["Photo strip (Home page)"] },
      { src: "/img/p/strip-row-2-photo-2.webp", label: "Row 2, photo 2", where: ["Photo strip (Home page)"] },
      { src: "/img/p/strip-row-2-photo-3.webp", label: "Row 2, photo 3", where: ["Photo strip (Home page)"] },
      { src: "/img/p/strip-row-2-photo-4.webp", label: "Row 2, photo 4", where: ["Photo strip (Home page)"] },
      { src: "/img/p/strip-row-2-photo-5.webp", label: "Row 2, photo 5", where: ["Photo strip (Home page)"] },
      { src: "/img/p/strip-row-2-photo-6.webp", label: "Row 2, photo 6", where: ["Photo strip (Home page)"] },
      { src: "/img/p/strip-row-2-photo-7.webp", label: "Row 2, photo 7", where: ["Photo strip (Home page)"] },
    ],
  },
  {
    id: "our-story-section-home-page",
    title: "Our story section (Home page)",
    slots: [
      { src: "/img/p/home-story-prayag.webp", label: "Prayag", where: ["Our story section (Home page)"] },
      { src: "/img/p/home-story-bartica.webp", label: "Bartica", where: ["Our story section (Home page)"] },
      { src: "/img/p/home-story-brampton.webp", label: "Brampton", where: ["Our story section (Home page)"] },
    ],
  },
  {
    id: "service-tiles-home-page",
    title: "Service tiles (Home page)",
    slots: [
      { src: "/img/p/tiles-book-a-hall.webp", label: "Book a hall", where: ["Service tiles (Home page)"] },
      { src: "/img/p/tiles-classes.webp", label: "Classes", where: ["Service tiles (Home page)"] },
      { src: "/img/p/tiles-jyotish.webp", label: "Jyotish", where: ["Service tiles (Home page)"] },
      { src: "/img/p/tiles-pujas-and-sanskars.webp", label: "Pujas and sanskars", where: ["Service tiles (Home page)"] },
      { src: "/img/p/tiles-vivah-sanskar.webp", label: "Vivah Sanskar", where: ["Service tiles (Home page)"] },
      { src: "/img/p/tiles-mata-ji-chowki.webp", label: "Mata Ji Chowki", where: ["Service tiles (Home page)"] },
      { src: "/img/p/tiles-sponsor-a-program.webp", label: "Sponsor a program", where: ["Service tiles (Home page)"] },
    ],
  },
  {
    id: "every-week-events-page",
    title: "Every week (Events page)",
    slots: [
      { src: "/img/p/weekly-sunday-satsang-photo-1.webp", label: "Sunday satsang", where: ["Every week (Events page)"] },
      { src: "/img/p/weekly-shiva-puja-photo-1.webp", label: "Shiva puja", where: ["Every week (Events page)"] },
      { src: "/img/p/weekly-hanuman-puja-photo-1.webp", label: "Hanuman puja", where: ["Every week (Events page)"] },
      { src: "/img/p/weekly-navgraha-puja-photo-1.webp", label: "Navgraha puja", where: ["Every week (Events page)"] },
      { src: "/img/p/weekly-full-moon-program-photo-1.webp", label: "Full moon program", where: ["Every week (Events page)"] },
    ],
  },
  {
    id: "sundarkand-and-bhajan-events-p",
    title: "Sundarkand and bhajan (Events page)",
    slots: [
      { src: "/img/p/highlights-sundarkand-path-photo-1.webp", label: "Sundarkand Path, photo 1", where: ["Sundarkand and bhajan (Events page)"] },
      { src: "/img/p/highlights-sundarkand-path-photo-2.webp", label: "Sundarkand Path, photo 2", where: ["Sundarkand and bhajan (Events page)"] },
      { src: "/img/p/highlights-sundarkand-path-photo-3.webp", label: "Sundarkand Path, photo 3", where: ["Sundarkand and bhajan (Events page)"] },
      { src: "/img/p/highlights-bhajan-jamming-photo-1.webp", label: "Bhajan jamming, photo 1", where: ["Sundarkand and bhajan (Events page)"] },
      { src: "/img/p/highlights-bhajan-jamming-photo-2.webp", label: "Bhajan jamming, photo 2", where: ["Sundarkand and bhajan (Events page)"] },
    ],
  },
  {
    id: "community-gatherings-events-pa",
    title: "Community gatherings (Events page)",
    slots: [
      { src: "/img/seniors-sunday.webp", label: "Seniors Sunday program", where: ["Community gatherings, Events page"] },
      { src: "/img/p/community-annadaanam.webp", label: "Annadaanam", where: ["Community gatherings (Events page)"] },
      { src: "/img/p/community-student-shows.webp", label: "Student shows", where: ["Community gatherings (Events page)"] },
    ],
  },
  {
    id: "halls",
    title: "Halls",
    slots: [
      { src: "/img/p/halls-hall-kailash-photo-1.webp", label: "Hall Kailash, photo 1", where: ["Halls"] },
      { src: "/img/p/halls-hall-kailash-photo-2.webp", label: "Hall Kailash, photo 2", where: ["Halls"] },
      { src: "/img/p/halls-hall-kailash-photo-3.webp", label: "Hall Kailash, photo 3", where: ["Halls"] },
      { src: "/img/p/halls-hall-vaikunth-photo-1.webp", label: "Hall Vaikunth, photo 1", where: ["Halls"] },
      { src: "/img/p/halls-hall-vaikunth-photo-2.webp", label: "Hall Vaikunth, photo 2", where: ["Halls"] },
      { src: "/img/p/halls-hall-vaikunth-photo-3.webp", label: "Hall Vaikunth, photo 3", where: ["Halls"] },
    ],
  },
  {
    id: "hall-occasions-halls-page",
    title: "Hall occasions (Halls page)",
    slots: [
      { src: "/img/p/occasions-weddings-and-vivah-sanskar.webp", label: "Weddings and Vivah Sanskar", where: ["Hall occasions (Halls page)"] },
      { src: "/img/p/occasions-receptions.webp", label: "Receptions", where: ["Hall occasions (Halls page)"] },
      { src: "/img/p/occasions-birthdays-and-baby-showers.webp", label: "Birthdays and baby showers", where: ["Hall occasions (Halls page)"] },
      { src: "/img/p/occasions-cultural-shows.webp", label: "Cultural shows", where: ["Hall occasions (Halls page)"] },
      { src: "/img/p/occasions-community-dinners.webp", label: "Community dinners", where: ["Hall occasions (Halls page)"] },
    ],
  },
  {
    id: "services-page",
    title: "Services page",
    slots: [
      { src: "/img/p/page-services-page-photo.webp", label: "Halls card", where: ["Services page"] },
      { src: "/img/p/services-puja-photo.webp", label: "Puja photo", where: ["Services page"] },
    ],
  },
  {
    id: "three-sangams-our-story",
    title: "Three sangams (Our story)",
    slots: [
      { src: "/img/p/sangams-prayag-india.webp", label: "Prayag, India", where: ["Three sangams (Our story)"] },
      { src: "/img/p/sangams-bartica-guyana.webp", label: "Bartica, Guyana", where: ["Three sangams (Our story)"] },
      { src: "/img/p/sangams-brampton-canada.webp", label: "Brampton, Canada", where: ["Three sangams (Our story)"] },
    ],
  },
  {
    id: "spiritual-leaders-our-story",
    title: "Spiritual leaders (Our story)",
    slots: [
      { src: "/img/p/leaders-pandit-munesh-dhanrajh.webp", label: "Pandit Munesh Dhanrajh", where: ["Spiritual leaders (Our story)"] },
      { src: "/img/p/leaders-dr-yudhishthir-dhanrajh.webp", label: "Dr. Yudhishthir Dhanrajh", where: ["Spiritual leaders (Our story)"] },
    ],
  },
  {
    id: "saundaryam-photos-our-story",
    title: "Saundaryam photos (Our story)",
    slots: [
      { src: "/img/p/saundaryam-aarti-before-the-murtis-in-the-redesigne.webp", label: "Aarti before the murtis in the redesigned mandir", where: ["Saundaryam photos (Our story)"] },
      { src: "/img/p/saundaryam-the-gold-and-white-interior-during-a-dan.webp", label: "The gold and white interior during a dance performance", where: ["Saundaryam photos (Our story)"] },
      { src: "/img/p/saundaryam-the-full-hall-under-the-new-ceiling.webp", label: "The full hall under the new ceiling", where: ["Saundaryam photos (Our story)"] },
      { src: "/img/p/saundaryam-devotees-gathered-in-the-redesigned-hall.webp", label: "Devotees gathered in the redesigned hall", where: ["Saundaryam photos (Our story)"] },
    ],
  },
  {
    id: "50-ft-shiva-murti-our-story",
    title: "50 ft Shiva murti (Our story)",
    slots: [
      { src: "/img/p/shiva-the-shiva-murti-in-haridwar-that-inspire.webp", label: "The Shiva murti in Haridwar that inspired the project", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-the-serene-face-before-raising.webp", label: "The unpainted face of the murti, eyes closed", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-steadying-the-face-section.webp", label: "A worker steadying the face section, held by a forklift", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-the-sections-at-spring-garden.webp", label: "Sections of the murti lying on the sand at the ashram", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-the-head-moved-by-forklift.webp", label: "The head of the murti being moved by forklift", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-the-body-standing-on-its-base.webp", label: "The body of the murti standing on its base, before the head was added", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-a-crane-lifting-the-trishul.webp", label: "A crane lifting the trishul up beside the murti", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-the-trishul-set-in-place.webp", label: "The top of the trishul being lowered into place", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-the-unpainted-murti-rising-inside-bamboo.webp", label: "The unpainted murti rising inside bamboo scaffolding", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-the-murti-being-painted-still-in-scaffol.webp", label: "The murti being painted, still in scaffolding", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-the-finished-murti-under-strings-of-flag.webp", label: "The finished murti under strings of flags at the inauguration", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-the-finished-50-ft-bhagwan-shiva-murti-a.webp", label: "The finished 50 ft Bhagwan Shiva murti against a blue sky", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-the-murti-lit-up-at-night.webp", label: "The murti lit up at night", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-the-murti-beside-the-river-at-badrinaath.webp", label: "The murti beside the river at Badrinaath Ashram", where: ["50 ft Shiva murti (Our story)"] },
      { src: "/img/p/shiva-flags-around-the-murti-at-the-inaugurati.webp", label: "Flags around the murti at the inauguration", where: ["50 ft Shiva murti (Our story)"] },
    ],
  },
  {
    id: "gallery-backup-photos-only-if-",
    title: "Gallery backup photos (only if Facebook photos can't load)",
    slots: [
      { src: "/img/p/backup-backup-photo-1.webp", label: "Backup photo 1", where: ["Gallery backup photos (only if Facebook photos can't load)"] },
      { src: "/img/p/backup-backup-photo-2.webp", label: "Backup photo 2", where: ["Gallery backup photos (only if Facebook photos can't load)"] },
      { src: "/img/p/backup-backup-photo-3.webp", label: "Backup photo 3", where: ["Gallery backup photos (only if Facebook photos can't load)"] },
      { src: "/img/p/backup-backup-photo-4.webp", label: "Backup photo 4", where: ["Gallery backup photos (only if Facebook photos can't load)"] },
      { src: "/img/p/backup-backup-photo-5.webp", label: "Backup photo 5", where: ["Gallery backup photos (only if Facebook photos can't load)"] },
      { src: "/img/p/backup-backup-photo-6.webp", label: "Backup photo 6", where: ["Gallery backup photos (only if Facebook photos can't load)"] },
      { src: "/img/p/backup-backup-photo-7.webp", label: "Backup photo 7", where: ["Gallery backup photos (only if Facebook photos can't load)"] },
      { src: "/img/p/backup-backup-photo-8.webp", label: "Backup photo 8", where: ["Gallery backup photos (only if Facebook photos can't load)"] },
      { src: "/img/p/backup-backup-photo-9.webp", label: "Backup photo 9", where: ["Gallery backup photos (only if Facebook photos can't load)"] },
      { src: "/img/p/backup-backup-photo-10.webp", label: "Backup photo 10", where: ["Gallery backup photos (only if Facebook photos can't load)"] },
    ],
  },
  {
    id: "website-credit",
    title: "Website credit",
    slots: [
      { src: "/img/p/credit-jash-photo.webp", label: "Website credit photo (Jash)", where: ["Made by Jash badge and card"], note: "A square headshot works best." },
    ],
  },
];

export const imageSlots = imageGroups.flatMap((g) => g.slots);
export const isImageSlot = (src: string) => imageSlots.some((s) => s.src === src);
