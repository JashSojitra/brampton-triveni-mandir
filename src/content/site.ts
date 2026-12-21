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
  volunteerEmail: "volunteers@trivenimandir.ca",
  donationsEmail: "donations@trivenimandir.ca",
  hours: { open: "8:00 am", close: "9:00 pm", label: "Open every day, 8 am to 9 pm" },
  aarti: [
    { h: 8, m: 0, label: "Morning aarti" },
    { h: 12, m: 0, label: "Midday aarti" },
    { h: 19, m: 0, label: "Evening aarti" },
  ],
  hallBookingForm: "https://forms.gle/E4Gf3jBABxBFvazJ8",
  sundarkandWhatsapp: "https://chat.whatsapp.com/EMikK6kbCOY6xQDQV2SalV",
  sundarkandLyrics: "https://drive.google.com/file/d/1_Miym6Z-jY3-5Fz7hrNEh101MIJNcSK2/view?usp=sharing",
  social: {
    youtube: "https://www.youtube.com/@bramptontrivenimandir",
    instagram: "https://www.instagram.com/triveni_mandir/",
    facebook: "https://www.facebook.com/bramptontrivenimandir",
    whatsapp: "https://whatsapp.com/channel/0029VaOqZUA47Xe5YdFSX70y",
    whatsappVolunteers: "https://whatsapp.com/channel/0029VbAmIKn9MF8zflrWkU2W",
  },
  developer: { name: "Jash Sojitra", linkedin: "https://www.linkedin.com/in/jashsojitra/" },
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
  { label: "Visit", href: "/visit", hint: "Hours, aarti times, directions" },
  { label: "Events", href: "/events", hint: "Sundarkand, bhajans, festivals" },
  { label: "Services", href: "/services", hint: "Halls, pujas, jyotish" },
  { label: "Learn", href: "/learn", hint: "Music, dance, language, yoga" },
  { label: "Get involved", href: "/get-involved", hint: "Donate, sponsor, volunteer" },
  { label: "Our story", href: "/our-story", hint: "The three sangams" },
  { label: "3D world", href: "/world", hint: "Walk the mandir, the sangam and the murti" },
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
    title: "Sunday satsang",
    slot: { dow: 0, start: "09:30", end: "12:00" },
    devanagari: "रविवार सत्संग",
    detail: "Puja, kirtan, Bhagwat Puran katha, bhog and aarti, then bhojan together.",
    image: "/img/festival-crowd-2.webp",
    river: "saraswati",
  },
  {
    day: "Monday",
    time: "6:30 to 7:45 pm",
    title: "Shiva puja",
    slot: { dow: 1, start: "18:30", end: "19:45" },
    devanagari: "शिव पूजा",
    detail: "Puja to Bhagwan Shiva, kirtan and Maha Shiv Puran katha, aarti and bhojan.",
    image: "/img/aarti-murtis.webp",
    river: "ganga",
  },
  {
    day: "Tuesday",
    time: "6:30 to 7:45 pm",
    title: "Hanuman puja",
    slot: { dow: 2, start: "18:30", end: "19:45" },
    devanagari: "हनुमान पूजा",
    detail: "Hanuman Swami puja, Hanuman Chalisa and Ramayan katha, aarti and bhojan.",
    image: "/img/katha-crowd.webp",
    river: "yamuna",
  },
  {
    day: "Saturday",
    time: "10:00 to 10:30 am",
    title: "Navgraha puja",
    slot: { dow: 6, start: "10:00", end: "10:30" },
    devanagari: "नवग्रह पूजा",
    detail: "A group puja for families, booked through the mandir office.",
    image: "/img/puja-closeup.webp",
    river: "saraswati",
  },
  {
    day: "Purnima",
    time: "6:30 to 7:45 pm",
    title: "Full moon program",
    devanagari: "पूर्णिमा",
    detail: "Puja, kirtan, pravachan, bhog and aarti on every full moon, then bhojan.",
    image: "/img/dancers-murtis.webp",
    river: "ganga",
  },
];

export const halls = [
  {
    name: "Hall Kailash",
    devanagari: "कैलाश",
    summary: "A bright, open hall for weddings, receptions and large dinners, with its own stage and projector screens.",
    images: ["/img/kailash-mandap.webp", "/img/kailash-dinner.webp", "/img/kailash-roses.webp"],
  },
  {
    name: "Hall Vaikunth",
    devanagari: "वैकुण्ठ",
    summary: "Our lower-level hall with a full stage, made for mandaps, cultural shows and celebrations of every size.",
    images: ["/img/vaikunth-wedding.webp", "/img/hall-flower-arch.webp", "/img/vaikunth-stage.webp"],
  },
];

export const hallAmenities = [
  "Catering",
  "Sound system",
  "Projector screens",
  "Dressing rooms",
  "Elevator access",
  "Shoe and coat room",
  "Panditji for your puja",
];

export const occasions = [
  { label: "Weddings and Vivah Sanskar", image: "/img/vaikunth-mandap.webp" },
  { label: "Receptions", image: "/img/hall-reception.webp" },
  { label: "Birthdays and baby showers", image: "/img/hall-green-arch.webp" },
  { label: "Cultural shows", image: "/img/hall-audience.webp" },
  { label: "Community dinners", image: "/img/hall-dining.webp" },
];

export const services = [
  { name: "Vivah Sanskar", note: "Hindu wedding ceremony by Panditji" },
  { name: "Ganesh Ji or Devta puja", note: "At the mandir or your home" },
  { name: "Navgraha puja", note: "Saturdays at 10 am, group puja" },
  { name: "Vehicle puja", note: "Blessing for a new car" },
  { name: "Mata Ji Chowki", note: "Bhajans, dance, aarti and bhojan" },
  { name: "Sundarkand path", note: "Group recitation for families" },
  { name: "Rudra Abhishek and Shanti Path", note: "Puja for blessings and peace" },
  { name: "Jyotish", note: "Birth chart reading with Dr. Yudhishthir Dhanrajh" },
];

// Festivals and special events, taken from the events on the current site.
export const festivals = [
  { name: "Makar Sankranti", devanagari: "मकर संक्रांति", season: "January", line: "Puja to welcome the sun on its journey north.", image: "/img/prayag-sunrise.webp", river: "saraswati" },
  { name: "Vasant Panchami", devanagari: "वसंत पंचमी", season: "Late winter", line: "Saraswati puja for students, musicians and teachers.", image: "/img/music-night.webp", river: "saraswati" },
  { name: "Maagh Purnima", devanagari: "माघ पूर्णिमा", season: "Late winter", line: "The holiest full moon of Kalpvaas at Prayag.", image: "/img/prayag-sunset.webp", river: "ganga" },
  { name: "Maha Shivratri", devanagari: "महाशिवरात्रि", season: "Late winter", line: "A full night of prahar pujas, abhishek and katha for Bhagwan Shiva.", image: "/img/aarti-murtis.webp", river: "ganga" },
  { name: "Holi Mela", devanagari: "होली मेला", season: "Spring", line: "Colour, food stalls and student performances for the whole family.", image: "/img/festival-crowd.webp", river: "saraswati" },
  { name: "Shri Raam Katha", devanagari: "श्री राम कथा", season: "Through the year", line: "Pravachan by Dr. Yudhishthir Dhanrajh with bhajan and sankirtan.", image: "/img/katha-crowd.webp", river: "yamuna" },
  { name: "Navratri", devanagari: "नवरात्रि", season: "Spring", line: "Nine nights of puja, kirtan and Ramayan katha, ending with Ramnavmi.", image: "/img/sundarkand-crowd.webp", river: "yamuna" },
  { name: "Akshaya Tritiya", devanagari: "अक्षय तृतीया", season: "Spring", line: "A day for new beginnings and lasting blessings.", image: "/img/puja-closeup.webp", river: "saraswati" },
  { name: "Mata Ganga Saptami", devanagari: "गंगा सप्तमी", season: "Spring", line: "Honouring Ganga Mata, who gives Triveni its name.", image: "/img/bartica-river.webp", river: "ganga" },
  { name: "Mata Sita Jayanti", devanagari: "सीता जयंती", season: "Spring", line: "Maa Sita puja, bhajan, pravachan and aarti.", image: "/img/dancers-murtis.webp", river: "yamuna" },
  { name: "Ganga Dussehra", devanagari: "गंगा दशहरा", season: "Early summer", line: "Remembering Ganga Mata's descent to earth.", image: "/img/prayag-sunrise.webp", river: "ganga" },
  { name: "Shani Dev Jayanti", devanagari: "शनि जयंती", season: "Early summer", line: "Puja for Shani Dev.", image: "/img/sundarkand-hall.webp", river: "saraswati" },
];

// The two programs the mandir wants to feature most.
export const highlights = [
  {
    key: "sundarkand",
    name: "Sundarkand Path",
    devanagari: "सुंदरकांड पाठ",
    when: "Every month",
    body: "The whole hall chants Sundarkand together for the blessings of Shri Hanuman Ji. Families sponsor the path and sit with Panditji for the puja, and bhojan is served to everyone afterwards.",
    image: "/img/sundarkand-hanuman.webp",
    extra: ["/img/sundarkand-crowd-2.webp", "/img/sundarkand-hall.webp"],
    actions: [
      { label: "Join the Sundarkand group", href: settings.sundarkandWhatsapp },
      { label: "Read the full path", href: settings.sundarkandLyrics },
    ],
  },
  {
    key: "bhajan",
    name: "Bhajan jamming",
    devanagari: "भजन संध्या",
    when: "Dates on the WhatsApp channel",
    body: "An open night of bhajans with harmonium, dholak and tabla. Sing along, bring an instrument, or just sit back and soak it in.",
    image: "/img/bhajan-musicians.webp",
    extra: ["/img/bhajan-crowd.webp"],
    actions: [{ label: "Get the next date", href: settings.social.whatsapp }],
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
  { name: "Student satsang", note: "Triveni Vidya students lead the program" },
];

export const community: { name: string; note: string; image: string; wide?: boolean }[] = [
  { name: "Seniors Sunday program", note: "Our seniors come together on Sundays for light exercise, activities and good company. Ask the office to join.", image: "/img/seniors-sunday.webp", wide: true },
  { name: "Annadaanam", note: "Volunteers cook and serve free meals to all.", image: "/img/sewa-volunteers.webp" },
  { name: "Student shows", note: "Singing, tabla, Kathak, Bollywood and Bharatanatyam on stage.", image: "/img/music-night.webp" },
];

// The services hub links out to each service's home.
export const serviceLinks = [
  { name: "Book a hall", note: "Hall Kailash and Hall Vaikunth for weddings and celebrations", href: "/halls", image: "/img/hall-flower-arch.webp", size: "lg" },
  { name: "Classes", note: "Music, dance, language, yoga and STEAM at Triveni Vidya", href: "/learn", image: "/img/dancers-murtis.webp", size: "md" },
  { name: "Jyotish", note: "Birth chart readings with Dr. Yudhishthir Dhanrajh", href: settings.phoneHref, image: "/img/dr-yudhishthir.webp", size: "sm" },
  { name: "Pujas and sanskars", note: "At the mandir or at home", href: "/services#pujas", image: "/img/puja-closeup.webp", size: "md" },
  { name: "Vivah Sanskar", note: "Your Hindu wedding ceremony with Panditji", href: "/services#pujas", image: "/img/vaikunth-mandap.webp", size: "sm" },
  { name: "Mata Ji Chowki", note: "Bhajans, dance, aarti and bhojan", href: settings.phoneHref, image: "/img/festival-crowd-2.webp", size: "sm" },
  { name: "Sponsor a program", note: "Mark a birthday, anniversary or memory", href: "/get-involved", image: "/img/sundarkand-crowd.webp", size: "sm" },
];

export const classes = [
  { group: "Music", items: ["Singing and harmonium", "Saraswati Mandali", "Tabla and dholak"] },
  { group: "Dance", items: ["Kathak", "Bharatanatyam", "Bollywood"] },
  { group: "Language", items: ["Hindi", "Sanskrit", "English"] },
  { group: "Dharma", items: ["Bal Shiksha", "Bhagavad Gita"] },
  { group: "Wellbeing and STEAM", items: ["Yoga and meditation", "STEAM"] },
];

export const sponsorship = [
  { name: "Monthly program", detail: "Purnima, Shivratri, Navratri, Sundarkand path or Mata Ji Chowki." },
  { name: "Weekly program, shared", detail: "Sponsor with up to two other families." },
  { name: "Weekly program, full", detail: "Your family sponsors the whole program." },
];

// Photos for each step pop up as the timeline scrolls. Empty lists show a "photo coming soon" frame.
// Swap in the exact photos when they arrive: add files to public/img/shiva and list them here.
export type Photo = { src: string; alt: string };

export const shivaJourney: { year: string; text: string; photos: Photo[] }[] = [
  {
    year: "2017",
    text: "Pandit Munesh Dhanrajh visits Haridwar, sees a towering Shiva murti, and resolves to build one in Essequibo.",
    photos: [{ src: "/img/shiva/haridwar-inspiration.webp", alt: "The Shiva murti in Haridwar that inspired the project" }],
  },
  {
    year: "2021",
    text: "The design goes to artisans in India. The murti is made in sections while Panditji refines the face, eyes, hands and feet.",
    photos: [],
  },
  {
    year: "2023",
    text: "The murti arrives at Badrinaath Ashram in Spring Garden, Essequibo Coast.",
    photos: [],
  },
  {
    year: "2024",
    text: "Local Essequibo contractors begin raising it.",
    photos: [
      { src: "/img/shiva/raising-1.webp", alt: "The unpainted murti rising inside bamboo scaffolding" },
      { src: "/img/shiva/raising-2.webp", alt: "The murti on its base with scaffolding around it" },
    ],
  },
  {
    year: "2025",
    text: "Grand inauguration on Magh Purnima, then a six-session Maha Shiv Puran Yajna led by Dr. Yudhishthir Dhanrajh.",
    photos: [
      { src: "/img/shiva/painting.webp", alt: "The murti being painted, still in scaffolding" },
      { src: "/img/shiva/inauguration.webp", alt: "The finished murti under strings of flags at the inauguration" },
    ],
  },
];

// Auto-rotating carousel shown once the timeline reaches the end.
export const shivaFinished: Photo[] = [
  { src: "/img/shiva/finished-day.webp", alt: "The finished 50 ft Bhagwan Shiva murti against a blue sky" },
  { src: "/img/shiva/finished-night.webp", alt: "The murti lit up at night" },
  { src: "/img/shiva-murti.webp", alt: "The murti beside the river at Badrinaath Ashram" },
  { src: "/img/shiva/inauguration.webp", alt: "Flags around the murti at the inauguration" },
];

// Project Saundaryam carousel. Placeholder photos of the new interior until the exact set is provided.
export const saundaryamPhotos: Photo[] = [
  { src: "/img/aarti-murtis.webp", alt: "Aarti before the murtis in the redesigned mandir" },
  { src: "/img/dancers-murtis.webp", alt: "The gold and white interior during a dance performance" },
  { src: "/img/festival-crowd-2.webp", alt: "The full hall under the new ceiling" },
  { src: "/img/katha-crowd.webp", alt: "Devotees gathered in the redesigned hall" },
];

export const leaders = [
  { name: "Pandit Munesh Dhanrajh", role: "Founder and spiritual leader", image: "/img/pandit-munesh.webp" },
  { name: "Dr. Yudhishthir Dhanrajh", role: "Spiritual leader and jyotishi", image: "/img/dr-yudhishthir.webp" },
];

export const fallbackGallery = [
  "/img/festival-crowd.webp",
  "/img/dancers-murtis.webp",
  "/img/music-night.webp",
  "/img/sewa-volunteers.webp",
  "/img/katha-crowd.webp",
  "/img/hall-flower-arch.webp",
  "/img/puja-closeup.webp",
  "/img/hall-event.webp",
  "/img/aarti-murtis.webp",
  "/img/festival-crowd-2.webp",
];
