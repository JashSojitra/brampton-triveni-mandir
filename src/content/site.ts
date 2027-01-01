// All site content lives here for now, shaped like the planned Sanity documents
// (siteSettings, weeklyProgram, service, hall, event, project, sponsorshipTier, person).
// When Sanity is added, each export becomes a GROQ query returning the same shape.

export const settings = {
  name: "Brampton Triveni Mandir",
  fullName: "Brampton Triveni Mandir and Community Centre",
  devanagari: "त्रिवेणी मंदिर",
  address: "20 Daviselm Drive, Brampton, Ontario L6X 0E6",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=20+Daviselm+Drive+Brampton+ON+L6X+0E6",
  phone: "905-450-3451",
  phoneHref: "tel:+19054503451",
  email: "info@trivenimandir.ca",
  /** Triveni Vidya class registration (Google Form the office already uses) */
  classForm: "https://forms.gle/8kGJLtxztRcrSFWo9",
  volunteerEmail: "volunteers@trivenimandir.ca",
  volunteerForm: "https://docs.google.com/forms/d/e/1FAIpQLSffrKwwZdGqCluQxdo1eHbRv3fq63c95BkdbfUNPkoV4jRqSA/viewform",
  donationsEmail: "donations@trivenimandir.ca",
  hours: { open: "8:00 am", close: "9:00 pm", label: "Open every day, 8 am to 9 pm" },
  aarti: [
    { h: 8, m: 0, label: "Morning Aarti" },
    { h: 12, m: 0, label: "Midday Aarti" },
    { h: 19, m: 0, label: "Evening Aarti" },
  ],
  hallBookingForm: "https://forms.gle/E4Gf3jBABxBFvazJ8",
  sundarkandWhatsapp: "https://chat.whatsapp.com/EMikK6kbCOY6xQDQV2SalV",
  sundarkandLyrics: "https://drive.google.com/file/d/1_Miym6Z-jY3-5Fz7hrNEh101MIJNcSK2/view?usp=sharing",
  /** The Sundarkand Path text in all three languages. Always link all three together. */
  sundarkandPdfs: [
    { lang: "English", label: "English", href: "https://drive.google.com/file/d/1_Miym6Z-jY3-5Fz7hrNEh101MIJNcSK2/view?usp=sharing" },
    { lang: "Hindi", label: "हिंदी", href: "https://www.scribd.com/document/685763217/Sunderkand-Path-Hindi" },
    { lang: "Gujarati", label: "ગુજરાતી", href: "https://www.scribd.com/doc/6524571/SUNDARKAND-SUNDAR-KAND-SundarKand-sundar-kand-Sunderkand-SUNDERKAND-Sunder-Kand-IN-GUJARATI-Gujarati" },
  ],
  social: {
    youtube: "https://www.youtube.com/@bramptontrivenimandir",
    instagram: "https://www.instagram.com/triveni_mandir/",
    facebook: "https://www.facebook.com/bramptontrivenimandir",
    whatsapp: "https://whatsapp.com/channel/0029VaOqZUA47Xe5YdFSX70y",
    whatsappVolunteers: "https://whatsapp.com/channel/0029VbAmIKn9MF8zflrWkU2W",
  },
  /** Badrinaath Ashram in Guyana, home of the 50 ft Shiva murti: the same mandir family. */
  guyana: { name: "Badrinaath Ashram, Guyana", url: "https://www.badrinaath.com/" },
  developer: {
    name: "Jash Sojitra",
    linkedin: "https://www.linkedin.com/in/jashsojitra/",
    photo: "/img/p/credit-jash-photo.webp",
    role: "Applied AI/ML Researcher and Web Developer",
    bio: "Computer Science at Algoma University, and part of the Brampton Triveni Mandir team. I designed and built this website for our mandir family.",
  },
  stats: [
    { value: 100000, suffix: "+", label: "devotees a year" },
    { value: 1500, suffix: "+", label: "volunteers" },
    { value: 450, suffix: "+", label: "students in Triveni Vidya" },
  ],
};

// The 3D world (src/components/world, /world) is on hold until it is redeveloped properly.
// While this is false every link to it is hidden and /world shows the not-found page.
export const features = { world: false };

const allNav = [
  { label: "Visit", href: "/visit", hint: "Hours, Aarti Times, Directions" },
  { label: "Events", href: "/events", hint: "Sundarkand, Bhajans, Festivals" },
  { label: "Services", href: "/services", hint: "Halls, Pujas, Jyotish" },
  { label: "Learn", href: "/learn", hint: "Music, Dance, Language, Yoga" },
  { label: "Get Involved", href: "/get-involved", hint: "Donate, Sponsor, Volunteer" },
  { label: "Stories", href: "/stories", hint: "Festivals and Celebrations, in Photos" },
  { label: "Gallery", href: "/gallery", hint: "Photos from Programs and Festivals" },
  { label: "Our Story", href: "/our-story", hint: "The Three Sangams" },
  { label: "3D World", href: "/world", hint: "Walk the Mandir, the Sangam and the Murti" },
];
export const nav = allNav.filter((n) => features.world || n.href !== "/world");

// Hindi words used as headings, with what they mean in plain English.
export const glossary: Record<string, string> = {
  "स्वागतम्": "welcome",
  "कार्यक्रम": "programs",
  "साप्ताहिक कार्यक्रम": "weekly programs",
  "पर्व और उत्सव": "festivals",
  "सेवाएँ": "services",
  "उत्सव भवन": "celebration halls",
  "पूजा और संस्कार": "prayers and rites of passage",
  "त्रिवेणी विद्या": "Triveni school of learning",
  "त्रिवेणी संगम": "where three rivers meet",
  "सेवा परियोजनाएँ": "seva projects",
  "झलकियाँ": "glimpses",
  "दान और सेवा": "giving and service",
  "संगम लोक": "the Sangam world",
  "सुंदरकांड पाठ": "recitation of the Sundarkand",
  "भजन संध्या": "evening of bhajans",
  "आज मंदिर में": "today at the mandir",
  "आगामी": "coming up",
  "सर्वे भवन्तु सुखिनः": "may all beings be happy",
};

export type Program = {
  day: string;
  time: string;
  /** exact weekly slot for the "next at the mandir" timer: day of week (0 = Sunday), 24-hour times */
  slot?: { dow: number; start: string; end: string };
  title: string;
  devanagari: string;
  detail: string;
  image: string;
  river: "ganga" | "yamuna" | "saraswati";
};

export const weeklyPrograms: Program[] = [
  {
    day: "Sunday",
    time: "9:30 am to 12 pm",
    title: "Sunday Satsang",
    slot: { dow: 0, start: "09:30", end: "12:00" },
    devanagari: "रविवार सत्संग",
    detail: "Puja, kirtan, Bhagwat Puran katha, bhog and aarti, then bhojan together.",
    image: "/img/p/weekly-sunday-satsang-photo-1.webp",
    river: "saraswati",
  },
  {
    day: "Monday",
    time: "6:30 to 7:45 pm",
    title: "Shiva Puja",
    slot: { dow: 1, start: "18:30", end: "19:45" },
    devanagari: "शिव पूजा",
    detail: "Puja to Bhagwan Shiva, kirtan and Maha Shiv Puran katha, aarti and bhojan.",
    image: "/img/p/weekly-shiva-puja-photo-1.webp",
    river: "ganga",
  },
  {
    day: "Tuesday",
    time: "6:30 to 7:45 pm",
    title: "Hanuman Puja",
    slot: { dow: 2, start: "18:30", end: "19:45" },
    devanagari: "हनुमान पूजा",
    detail: "Hanuman Swami puja, Hanuman Chalisa and Ramayan katha, aarti and bhojan.",
    image: "/img/p/weekly-hanuman-puja-photo-1.webp",
    river: "yamuna",
  },
  {
    day: "Saturday",
    time: "10:00 to 10:30 am",
    title: "Navgraha Puja",
    slot: { dow: 6, start: "10:00", end: "10:30" },
    devanagari: "नवग्रह पूजा",
    detail: "A group puja for families, booked through the mandir office.",
    image: "/img/p/weekly-navgraha-puja-photo-1.webp",
    river: "saraswati",
  },
  {
    day: "Purnima",
    time: "6:30 to 7:45 pm",
    title: "Full Moon Program",
    devanagari: "पूर्णिमा",
    detail: "Puja, kirtan, pravachan, bhog and aarti on every full moon, then bhojan.",
    image: "/img/p/weekly-full-moon-program-photo-1.webp",
    river: "ganga",
  },
];

export const halls = [
  {
    name: "Hall Kailash",
    devanagari: "कैलाश",
    summary: "A bright, open hall for weddings, receptions and large dinners, with three portable stages you can set up your way.",
    specs: { size: "88 ft x 90 ft", area: "6,500 sq ft", ceiling: "18 ft", stage: "3 portable stages, 8 ft x 4 ft each" },
    floorPlan: "/img/halls/kailash-floor-plan.webp",
    images: ["/img/p/halls-hall-kailash-photo-1.webp", "/img/p/halls-hall-kailash-photo-2.webp", "/img/p/halls-hall-kailash-photo-3.webp"],
  },
  {
    name: "Hall Vaikunth",
    devanagari: "वैकुण्ठ",
    summary: "Our larger hall with a full stage and bride and groom suites, made for mandaps, cultural shows and celebrations of every size.",
    specs: { size: "88 ft x 112 ft", area: "10,000 sq ft", ceiling: "18 ft", stage: "Full stage, 48 ft x 25 ft" },
    floorPlan: "/img/halls/vaikunth-floor-plan.webp",
    images: ["/img/p/halls-hall-vaikunth-photo-1.webp", "/img/p/halls-hall-vaikunth-photo-2.webp", "/img/p/halls-hall-vaikunth-photo-3.webp"],
  },
];

export const hallAmenities = [
  "Catering",
  "Sound system",
  "Projector screens",
  "Bride and groom suites",
  "Elevator access",
  "Shoe and coat room",
  "Panditji for your puja",
];

export const occasions = [
  { label: "Weddings and Vivah Sanskar", image: "/img/p/occasions-weddings-and-vivah-sanskar.webp" },
  { label: "Receptions", image: "/img/p/occasions-receptions.webp" },
  { label: "Birthdays and Baby Showers", image: "/img/p/occasions-birthdays-and-baby-showers.webp" },
  { label: "Cultural Shows", image: "/img/p/occasions-cultural-shows.webp" },
  { label: "Community Dinners", image: "/img/p/occasions-community-dinners.webp" },
];

export const services = [
  { name: "Vivah Sanskar", note: "Hindu wedding ceremony by Panditji" },
  { name: "Ganesh Ji or Devta Puja", note: "At the mandir or your home" },
  { name: "Navgraha Puja", note: "Saturdays at 10 am, group puja" },
  { name: "Vehicle Puja", note: "Blessing for a new car" },
  { name: "Mata Ji Chowki", note: "Bhajans, dance, aarti and bhojan" },
  { name: "Sundarkand Path", note: "Group recitation for families" },
  { name: "Rudra Abhishek and Shanti Path", note: "Puja for blessings and peace" },
  { name: "Jyotish", note: "Birth chart reading with Dr. Yudhishthir Dhanrajh" },
];

// Festivals and special events, taken from the events on the current site.
// The mandir's flagship celebrations, in calendar order. Each has its own photo (Site images)
// and can link to a story about last year's celebration (Stories, by its key).
export const festivals = [
  { key: "maha-shivratri", name: "Maha Shivratri", devanagari: "महाशिवरात्रि", season: "February or March", line: "A full night of prahar pujas, abhishek and katha for Bhagwan Shiva.", image: "/img/festivals/maha-shivratri.webp", river: "ganga" },
  { key: "holi-mela", name: "Holi Mela", devanagari: "होली मेला", season: "March", line: "Colour, music, food stalls and student performances for the whole family.", image: "/img/festivals/holi-mela.webp", river: "saraswati" },
  { key: "chaitra-navratri", name: "Chaitra Navratri and Ram Navami", devanagari: "चैत्र नवरात्रि और राम नवमी", season: "March or April", line: "Nine nights of puja and kirtan for Mata Rani, ending with the celebration of Shri Ram's birth.", image: "/img/festivals/chaitra-navratri.webp", river: "yamuna" },
  { key: "shravan-mondays", name: "Shravan Mondays", devanagari: "श्रावण सोमवार", season: "July and August", line: "Every Monday of the holy month of Shravan, abhishek and puja for Bhagwan Shiva.", image: "/img/festivals/shravan-mondays.webp", river: "ganga" },
  { key: "janmashtami", name: "Janmashtami", devanagari: "जन्माष्टमी", season: "August or September", line: "Bhajans, katha and celebration for the birth of Shri Krishna.", image: "/img/festivals/janmashtami.webp", river: "yamuna" },
  { key: "ganesh-chaturthi", name: "Ganesh Chaturthi and Visarjan Mela", devanagari: "गणेश चतुर्थी और विसर्जन मेला", season: "August or September", line: "Ganesh Ji is welcomed with puja and bhajans, then sent off in joy at the Visarjan Mela.", image: "/img/festivals/ganesh-chaturthi.webp", river: "saraswati" },
  { key: "sharad-navratri", name: "Sharad Navratri", devanagari: "शारदीय नवरात्रि", season: "September or October", line: "Nine nights of puja, bhajans and kirtan for the nine forms of Mata Durga.", image: "/img/festivals/sharad-navratri.webp", river: "yamuna" },
  { key: "old-years-night", name: "Old Year's Night", devanagari: "वर्ष की अंतिम रात", season: "December 31", line: "Bhajans, satsang and celebration until 12 midnight, welcoming the new year together at the mandir.", image: "/img/festivals/old-years-night.webp", river: "saraswati" },
];

// The two programs the mandir wants to feature most.
export const highlights = [
  {
    key: "sundarkand",
    name: "Sundarkand Path",
    devanagari: "सुंदरकांड पाठ",
    when: "Every month",
    body: "The whole hall chants Sundarkand together for the blessings of Shri Hanuman Ji. Families sponsor the path and sit with Panditji for the puja, and bhojan is served to everyone afterwards.",
    image: "/img/p/highlights-sundarkand-path-photo-1.webp",
    extra: ["/img/p/highlights-sundarkand-path-photo-2.webp", "/img/p/highlights-sundarkand-path-photo-3.webp"],
    actions: [
      { label: "Join the Sundarkand group", href: settings.sundarkandWhatsapp },
      { label: "Read the path in English", href: settings.sundarkandPdfs[0].href },
      { label: "हिंदी में पढ़ें", href: settings.sundarkandPdfs[1].href },
      { label: "ગુજરાતીમાં વાંચો", href: settings.sundarkandPdfs[2].href },
    ],
  },
  {
    key: "bhajan",
    name: "Bhajan Jamming",
    devanagari: "भजन संध्या",
    when: "Dates by email and on WhatsApp",
    body: "An open night of bhajans with harmonium, dholak and tabla. Sing along, bring an instrument, or just sit back and soak it in.",
    image: "/img/p/highlights-bhajan-jamming-photo-1.webp",
    extra: ["/img/p/highlights-bhajan-jamming-photo-2.webp"],
    actions: [{ label: "Get Bhajan Jam alerts", href: "/bhajan-jam" }],
  },
];

// The katha read through the year at each weekly program.
export const weeklyKatha = [
  { day: "Sunday", dow: 0, program: "Sunday satsang", name: "Bhagwat Puran Katha", devanagari: "भागवत पुराण कथा", time: "9:30 am to 12 pm", note: "Stories of Bhagwan Vishnu and Shri Krishna from the Shrimad Bhagwat, at the Sunday satsang.", image: "/img/katha/sunday.webp" },
  { day: "Monday", dow: 1, program: "Shiva puja", name: "Maha Shiv Puran Katha", devanagari: "शिव महापुराण कथा", time: "6:30 to 7:45 pm", note: "The glory of Bhagwan Shiva from the Shiv Mahapuran, at the Monday Shiva puja.", image: "/img/katha/monday.webp" },
  { day: "Tuesday", dow: 2, program: "Hanuman puja", name: "Ramayan Katha", devanagari: "रामायण कथा", time: "6:30 to 7:45 pm", note: "The life of Shri Ram, with Hanuman ji at its heart, at the Tuesday Hanuman puja.", image: "/img/katha/tuesday.webp" },
];

export const monthly = [
  { name: "Purnima", note: "Every full moon, 6:30 to 7:45 pm" },
  { name: "Monthly Shivratri", note: "Laghu Shivratri puja for Bhagwan Shiva" },
  { name: "Sundarkand Path", note: "Monthly, with bhojan for all" },
  { name: "Mata Ji Chowki", note: "Bhajans, dance and aarti for Mata Rani" },
  { name: "Student Satsang", note: "Triveni Vidya students lead the program" },
];

export const community: { name: string; note: string; image: string; wide?: boolean }[] = [
  { name: "Seniors Sunday Program", note: "Our seniors come together on Sundays for light exercise, activities and good company. Ask the office to join.", image: "/img/seniors-sunday.webp", wide: true },
  { name: "Annadaanam", note: "Volunteers cook and serve free meals to all.", image: "/img/p/community-annadaanam.webp" },
  { name: "Student Shows", note: "Singing, tabla, Kathak, Bollywood and Bharatanatyam on stage.", image: "/img/p/community-student-shows.webp" },
];

// The services hub links out to each service's home.
export const serviceLinks = [
  { name: "Book a Hall", note: "Hall Kailash and Hall Vaikunth for weddings and celebrations", href: "/halls", image: "/img/p/tiles-book-a-hall.webp", size: "lg" },
  { name: "Classes", note: "Music, dance, language, yoga and STEAM at Triveni Vidya", href: "/learn", image: "/img/p/tiles-classes.webp", size: "md" },
  { name: "Jyotish", note: "Birth chart readings with Dr. Yudhishthir Dhanrajh", href: settings.phoneHref, image: "/img/p/tiles-jyotish.webp", size: "sm" },
  { name: "Pujas and Sanskars", note: "At the mandir or at home", href: "/services#pujas", image: "/img/p/tiles-pujas-and-sanskars.webp", size: "md" },
  { name: "Vivah Sanskar", note: "Your Hindu wedding ceremony with Panditji", href: "/services#pujas", image: "/img/p/tiles-vivah-sanskar.webp", size: "sm" },
  { name: "Mata Ji Chowki", note: "Bhajans, dance, aarti and bhojan", href: settings.phoneHref, image: "/img/p/tiles-mata-ji-chowki.webp", size: "sm" },
  { name: "Sponsor a Program", note: "Mark a birthday, anniversary or memory", href: "/get-involved", image: "/img/p/tiles-sponsor-a-program.webp", size: "sm" },
];

export const classes = [
  { group: "Music", items: ["Singing and harmonium", "Saraswati Mandali", "Tabla and dholak"] },
  { group: "Dance", items: ["Kathak", "Bharatanatyam", "Bollywood"] },
  { group: "Language", items: ["Hindi", "Sanskrit", "English"] },
  { group: "Dharma", items: ["Bal Shiksha", "Bhagavad Gita"] },
  { group: "Wellbeing and STEAM", items: ["Yoga and meditation", "STEAM"] },
];

export const sponsorship = [
  { name: "Monthly Program", detail: "Purnima, Shivratri, Navratri, Sundarkand path or Mata Ji Chowki." },
  { name: "Weekly Program, Shared", detail: "Sponsor with up to two other families." },
  { name: "Weekly Program, Full", detail: "Your family sponsors the whole program." },
];

// Photos for each step pop up as the timeline scrolls. Empty lists show a "photo coming soon" frame.
// Up to four photos per step; mark landscape ones as wide.
export type Photo = { src: string; alt: string; /** landscape shots get a landscape frame */ wide?: boolean };

export const shivaJourney: { year: string; text: string; photos: Photo[] }[] = [
  {
    year: "2017",
    text: "Pandit Munesh Dhanrajh visits Haridwar, sees a towering Shiva murti, and resolves to build one in Essequibo.",
    photos: [{ src: "/img/p/shiva-the-shiva-murti-in-haridwar-that-inspire.webp", alt: "The Shiva murti in Haridwar that inspired the project" }],
  },
  {
    year: "2021",
    text: "The design goes to artisans in India. The murti is made in sections while Panditji refines the face, eyes, hands and feet.",
    photos: [
      { src: "/img/p/shiva-the-serene-face-before-raising.webp", alt: "The unpainted face of the murti, eyes closed" },
      { src: "/img/p/shiva-steadying-the-face-section.webp", alt: "A worker steadying the face section, held by a forklift", wide: true },
    ],
  },
  {
    year: "2023",
    text: "The murti arrives at Badrinaath Ashram in Spring Garden, Essequibo Coast.",
    photos: [
      { src: "/img/p/shiva-the-sections-at-spring-garden.webp", alt: "Sections of the murti lying on the sand at the ashram", wide: true },
      { src: "/img/p/shiva-the-head-moved-by-forklift.webp", alt: "The head of the murti being moved by forklift", wide: true },
    ],
  },
  {
    year: "2024",
    text: "Local Essequibo contractors begin raising it.",
    photos: [
      { src: "/img/p/shiva-the-body-standing-on-its-base.webp", alt: "The body of the murti standing on its base, before the head was added" },
      { src: "/img/p/shiva-a-crane-lifting-the-trishul.webp", alt: "A crane lifting the trishul up beside the murti" },
      { src: "/img/p/shiva-the-trishul-set-in-place.webp", alt: "The top of the trishul being lowered into place" },
      { src: "/img/p/shiva-the-unpainted-murti-rising-inside-bamboo.webp", alt: "The unpainted murti rising inside bamboo scaffolding" },
    ],
  },
  {
    year: "2025",
    text: "Grand inauguration on Magh Purnima, then a six-session Maha Shivapuran Yajna led by Dr. Yudhishthir Dhanrajh.",
    photos: [
      { src: "/img/p/shiva-the-murti-being-painted-still-in-scaffol.webp", alt: "The murti being painted, still in scaffolding" },
      { src: "/img/p/shiva-the-finished-murti-under-strings-of-flag.webp", alt: "The finished murti under strings of flags at the inauguration" },
    ],
  },
];

// Auto-rotating carousel shown once the timeline reaches the end.
export const shivaFinished: Photo[] = [
  { src: "/img/p/shiva-the-finished-50-ft-bhagwan-shiva-murti-a.webp", alt: "The finished 50 ft Bhagwan Shiva murti against a blue sky" },
  { src: "/img/p/shiva-the-murti-lit-up-at-night.webp", alt: "The murti lit up at night" },
  { src: "/img/p/shiva-the-murti-beside-the-river-at-badrinaath.webp", alt: "The murti beside the river at Badrinaath Ashram" },
  { src: "/img/p/shiva-flags-around-the-murti-at-the-inaugurati.webp", alt: "Flags around the murti at the inauguration" },
];

// Project Saundaryam carousel. Placeholder photos of the new interior until the exact set is provided.
export const saundaryamPhotos: Photo[] = [
  { src: "/img/p/saundaryam-aarti-before-the-murtis-in-the-redesigne.webp", alt: "Aarti before the murtis in the redesigned mandir" },
  { src: "/img/p/saundaryam-the-gold-and-white-interior-during-a-dan.webp", alt: "The gold and white interior during a dance performance" },
  { src: "/img/p/saundaryam-the-full-hall-under-the-new-ceiling.webp", alt: "The full hall under the new ceiling" },
  { src: "/img/p/saundaryam-devotees-gathered-in-the-redesigned-hall.webp", alt: "Devotees gathered in the redesigned hall" },
];

// Leave bio out until there is one; the portrait and role show on their own.
export const leaders: { name: string; role: string; image: string; bio?: string[] }[] = [
  {
    name: "Pandit Munesh Dhanrajh",
    role: "Founder and spiritual leader",
    image: "/img/p/leaders-pandit-munesh-dhanrajh.webp",
    bio: [
      "He grew up learning panditai from his father, Pandit Dhanrajh Senior. At an early age he moved from Essequibo to Bartica to take charge of Bartica Triveni Mandir, named for the meeting of three rivers: the Cuyuni, the Mazaruni and the Essequibo.",
      "In 2023 he opened Brampton Triveni Mandir in Canada, where he is the Spiritual Leader.",
    ],
  },
  {
    name: "Dr. Yudhishthir Dhanrajh",
    role: "Spiritual leader",
    image: "/img/p/leaders-dr-yudhishthir-dhanrajh.webp",
    bio: [
      "Born and raised in Guyana, he carries the family's Purohit Parampara into its third generation as a katha vachak, jyotish acharya and spiritual leader. He is a Vyas like his grandfather, the late Pandit Dhanrajh Senior, and his father, Pandit Munesh Dhanrajh, who both trained him in Purohit Karma.",
      "After a university degree in Biomedical Science, he studied Sanskrit, Jyotish and Dharma Shastra in Kashi, and the Shrimad Bhagwat Mahapuran in Vrindavan. He now serves at Brampton Triveni Mandir in Canada, where his kathas bring together Hindi, English, Sanskrit, bhajans and kirtan.",
      "In February 2025 he was the officiating Vyas of the Maha Shivapuran Yajna for the inauguration of the 50 ft murti of Bhagwan Shiva at Badrinaath Ashram in Guyana, which took place on Magh Purnima.",
    ],
  },
];

export const fallbackGallery = [
  "/img/p/backup-backup-photo-1.webp",
  "/img/p/backup-backup-photo-2.webp",
  "/img/p/backup-backup-photo-3.webp",
  "/img/p/backup-backup-photo-4.webp",
  "/img/p/backup-backup-photo-5.webp",
  "/img/p/backup-backup-photo-6.webp",
  "/img/p/backup-backup-photo-7.webp",
  "/img/p/backup-backup-photo-8.webp",
  "/img/p/backup-backup-photo-9.webp",
  "/img/p/backup-backup-photo-10.webp",
];
