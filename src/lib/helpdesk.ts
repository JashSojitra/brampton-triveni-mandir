// The mandir helpdesk: scripted answers (no AI) built from the same content as the site,
// so it never drifts from what the pages say. It matches keywords in English, Hindi,
// Gujarati and Punjabi, answers in the visitor's language, and points to the office for
// anything it doesn't cover. Translations should be proofread by a native speaker.

import { services, settings, weeklyPrograms } from "@/content/site";
import * as bundled from "@/content/whatsOn";
import type { WhatsOnItem } from "@/content/whatsOn";

// The scripted answers read the same flyers and classes the office edits in /admin.
let classes: WhatsOnItem[] = bundled.classes;
let events: WhatsOnItem[] = bundled.events;
export function setLiveContent(live?: { events: WhatsOnItem[]; classes: WhatsOnItem[] }) {
  if (!live) return;
  classes = live.classes;
  events = live.events;
}

export type Lang = "en" | "hi" | "gu" | "pa";
export type Link = { label: string; href: string };
export type Reply = { text: string; links?: Link[] };

export const LANGS: { id: Lang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "hi", label: "हिंदी" },
  { id: "gu", label: "ગુજરાતી" },
  { id: "pa", label: "ਪੰਜਾਬੀ" },
];

/** The script someone typed in tells us their language. Latin text means English, unless the
 *  visitor picked a language with the buttons (then romanised Hindi etc. still gets that language). */
/** Hindi, Gujarati or Punjabi typed in English letters ("aarti kab hai"). These go to the AI, which reads them better than the script. */
export function looksTransliterated(text: string) {
  const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
  const hits = words.filter((w) =>
    /^(hai|hain|kab|kya|kaise|kitne|kitna|baje|kahan|kaha|mujhe|hum|aap|kar|karna|chahiye|milega|hoga|nahi|nahin|che|chhe|ketla|kyare|kya|kem|shu|tame|mane|kithe|kidda|milda|langar|kiddan|ki|haan|ji|tusi|sanu|vich|da|di|de|vage|samay|puja|karvi|aarti|kripya|bataiye|batao)$/.test(w),
  ).length;
  return words.length > 0 && hits >= 2 && hits / words.length >= 0.3;
}

export function detectLang(text: string, current: Lang, picked: boolean): Lang {
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[਀-੿]/.test(text)) return "pa";
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  return picked ? current : "en";
}

type T = Record<Lang, string>;
const t = (en: string, hi: string, gu: string, pa: string): T => ({ en, hi, gu, pa });

const DAYS: Record<string, T> = {
  Sunday: t("Sunday", "रविवार", "રવિવાર", "ਐਤਵਾਰ"),
  Monday: t("Monday", "सोमवार", "સોમવાર", "ਸੋਮਵਾਰ"),
  Tuesday: t("Tuesday", "मंगलवार", "મંગળવાર", "ਮੰਗਲਵਾਰ"),
  Saturday: t("Saturday", "शनिवार", "શનિવાર", "ਸ਼ਨੀਵਾਰ"),
  Purnima: t("Every full moon", "हर पूर्णिमा", "દરેક પૂર્ણિમા", "ਹਰ ਪੂਰਨਮਾਸ਼ੀ"),
};
const range = (s: string) => s.replace(/ to /g, "–");

const UI = {
  title: t("Ask the Mandir", "मंदिर से पूछें", "મંદિરને પૂછો", "ਮੰਦਰ ਨੂੰ ਪੁੱਛੋ"),
  hello: t(
    "Namaste 🙏 How can I help you today?\n\nPick a topic below or type your question. You can change the language from the buttons at the top.",
    "नमस्ते 🙏 आज मैं आपकी क्या मदद कर सकता हूँ?\n\nनीचे कोई विषय चुनें या अपना प्रश्न लिखें। ऊपर के बटनों से भाषा बदल सकते हैं।",
    "નમસ્તે 🙏 આજે હું તમારી શું મદદ કરી શકું?\n\nનીચે વિષય પસંદ કરો અથવા તમારો પ્રશ્ન લખો. ઉપરના બટનોથી ભાષા બદલી શકો છો.",
    "ਨਮਸਤੇ 🙏 ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕੀ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?\n\nਹੇਠਾਂ ਕੋਈ ਵਿਸ਼ਾ ਚੁਣੋ ਜਾਂ ਆਪਣਾ ਸਵਾਲ ਲਿਖੋ। ਉੱਪਰ ਦਿੱਤੇ ਬਟਨਾਂ ਤੋਂ ਭਾਸ਼ਾ ਬਦਲ ਸਕਦੇ ਹੋ।",
  ),
  teaser: t("Namaste! Have a question?", "नमस्ते! कोई प्रश्न है?", "નમસ્તે! કોઈ પ્રશ્ન છે?", "ਨਮਸਤੇ! ਕੋਈ ਸਵਾਲ ਹੈ?"),
  teaserSub: t(
    "Ask me about timings, events, bookings and more.",
    "समय, कार्यक्रम, बुकिंग और बहुत कुछ पूछें।",
    "સમય, કાર્યક્રમો, બુકિંગ અને વધુ વિશે પૂછો.",
    "ਸਮੇਂ, ਸਮਾਗਮਾਂ, ਬੁਕਿੰਗ ਅਤੇ ਹੋਰ ਬਾਰੇ ਪੁੱਛੋ।",
  ),
  teaserCta: t("Ask me", "पूछें", "પૂછો", "ਪੁੱਛੋ"),
  placeholder: t("Type your question", "अपना प्रश्न लिखें", "તમારો પ્રશ્ન લખો", "ਆਪਣਾ ਸਵਾਲ ਲਿਖੋ"),
  send: t("Send", "भेजें", "મોકલો", "ਭੇਜੋ"),
  note: t(
    "Automatic answers from the mandir's information. For anything else, contact the office.",
    "ये उत्तर मंदिर की जानकारी से अपने-आप दिए जाते हैं। बाकी किसी भी बात के लिए कार्यालय से संपर्क करें।",
    "આ જવાબો મંદિરની માહિતીમાંથી આપોઆપ આપવામાં આવે છે. બીજી કોઈ પણ બાબત માટે કાર્યાલયનો સંપર્ક કરો.",
    "ਇਹ ਜਵਾਬ ਮੰਦਰ ਦੀ ਜਾਣਕਾਰੀ ਤੋਂ ਆਪਣੇ-ਆਪ ਦਿੱਤੇ ਜਾਂਦੇ ਹਨ। ਹੋਰ ਕਿਸੇ ਵੀ ਗੱਲ ਲਈ ਦਫ਼ਤਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",
  ),
  noteAi: t(
    "AI answers from the mandir's information. They can make mistakes, so confirm anything important with the office.",
    "ये AI उत्तर मंदिर की जानकारी से दिए जाते हैं। इनमें गलती हो सकती है, इसलिए ज़रूरी बातें कार्यालय से पक्का करें।",
    "આ AI જવાબો મંદિરની માહિતીમાંથી આપવામાં આવે છે. તેમાં ભૂલ થઈ શકે છે, તેથી મહત્વની બાબતો કાર્યાલય પાસેથી ખાતરી કરો.",
    "ਇਹ AI ਜਵਾਬ ਮੰਦਰ ਦੀ ਜਾਣਕਾਰੀ ਤੋਂ ਦਿੱਤੇ ਜਾਂਦੇ ਹਨ। ਇਨ੍ਹਾਂ ਵਿੱਚ ਗਲਤੀ ਹੋ ਸਕਦੀ ਹੈ, ਇਸ ਲਈ ਜ਼ਰੂਰੀ ਗੱਲਾਂ ਦਫ਼ਤਰ ਤੋਂ ਪੱਕੀਆਂ ਕਰੋ।",
  ),
  open: t("Ask the Mandir", "मंदिर से पूछें", "મંદિરને પૂછો", "ਮੰਦਰ ਨੂੰ ਪੁੱਛੋ"),
  close: t("Close", "बंद करें", "બંધ કરો", "ਬੰਦ ਕਰੋ"),
};
export const ui = (k: keyof typeof UI, l: Lang) => UI[k][l];

const L = {
  call: t(`Call ${settings.phone}`, `कॉल करें ${settings.phone}`, `કૉલ કરો ${settings.phone}`, `ਕਾਲ ਕਰੋ ${settings.phone}`),
  email: t("Email the office", "कार्यालय को ईमेल करें", "કાર્યાલયને ઇમેઇલ કરો", "ਦਫ਼ਤਰ ਨੂੰ ਈਮੇਲ ਕਰੋ"),
  map: t("Open in Google Maps", "Google Maps में खोलें", "Google Maps માં ખોલો", "Google Maps ਵਿੱਚ ਖੋਲ੍ਹੋ"),
};
const callLink = (l: Lang): Link => ({ label: L.call[l], href: settings.phoneHref });
const mailLink = (l: Lang, subject = "Question"): Link => ({ label: L.email[l], href: `mailto:${settings.email}?subject=${encodeURIComponent(subject)}` });
const page = (label: T, href: string) => (l: Lang): Link => ({ label: label[l], href });

/** What to say when the question is outside what the helpdesk knows. */
export function fallback(l: Lang): Reply {
  const text = t(
    `I don't have the answer to that. Please email ${settings.email} or call reception at ${settings.phone}, and the office will help you.`,
    `मेरे पास इसका उत्तर नहीं है। कृपया ${settings.email} पर ईमेल करें या रिसेप्शन को ${settings.phone} पर कॉल करें, कार्यालय आपकी मदद करेगा।`,
    `મારી પાસે આનો જવાબ નથી. કૃપા કરીને ${settings.email} પર ઇમેઇલ કરો અથવા રિસેપ્શનને ${settings.phone} પર કૉલ કરો, કાર્યાલય તમારી મદદ કરશે.`,
    `ਮੇਰੇ ਕੋਲ ਇਸਦਾ ਜਵਾਬ ਨਹੀਂ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ${settings.email} 'ਤੇ ਈਮੇਲ ਕਰੋ ਜਾਂ ਰਿਸੈਪਸ਼ਨ ਨੂੰ ${settings.phone} 'ਤੇ ਕਾਲ ਕਰੋ, ਦਫ਼ਤਰ ਤੁਹਾਡੀ ਮਦਦ ਕਰੇਗਾ।`,
  );
  return { text: text[l], links: [mailLink(l), callLink(l)] };
}

const fmtTime = (h: number, m: number) => `${((h + 11) % 12) + 1}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
const aartiTimes = settings.aarti.map((a) => fmtTime(a.h, a.m)).join(", ");

type Intent = {
  id: string;
  /** Topic button label; intents without one are only reached by typing. */
  chip?: T;
  keys: string[];
  weight?: number;
  answer: (l: Lang, text: string) => Reply;
};

const CLASS_KEYS: { keys: string[]; title: string }[] = [
  { keys: ["kathak", "कथक", "કથક", "ਕਥਕ"], title: "Kathak class" },
  { keys: ["english", "अंग्रेज़ी", "अंग्रेजी", "અંગ્રેજી", "ਅੰਗਰੇਜ਼ੀ"], title: "English class" },
  { keys: ["guitar", "गिटार", "ગિટાર", "ਗਿਟਾਰ"], title: "Guitar classes" },
  { keys: ["violin", "वायलिन", "વાયોલિન", "ਵਾਇਲਨ"], title: "Violin class" },
  { keys: ["sitar", "सितार", "સિતાર", "ਸਿਤਾਰ"], title: "Sitar class" },
  { keys: ["coding", "robotics", "robot", "कोडिंग", "રોબોટિક્સ", "કોડિંગ", "ਕੋਡਿੰਗ"], title: "Coding and robotics" },
  { keys: ["sanskrit", "संस्कृत", "સંસ્કૃત", "ਸੰਸਕ੍ਰਿਤ"], title: "Sanskrit, level 1" },
  { keys: ["meditation", "yoga", "pranayam", "ध्यान", "योग", "ધ્યાન", "યોગ", "ਧਿਆਨ", "ਯੋਗ"], title: "Meditation classes" },
  { keys: ["baal shiksha", "bal shiksha", "बाल शिक्षा", "બાલ શિક્ષા", "ਬਾਲ ਸਿੱਖਿਆ", "kids", "children", "बच्चों", "બાળકો", "ਬੱਚਿਆਂ"], title: "Baal Shiksha 2026–2027" },
];

function classLine(title: string) {
  const c = classes.find((x) => x.title === title);
  return c ? `${c.title}${c.when ? `: ${c.when}` : ""}` : title;
}

const INTENTS: Intent[] = [
  {
    id: "greet",
    keys: ["hi", "hello", "hey", "namaste", "namaskar", "jai shri", "jai shree", "नमस्ते", "नमस्कार", "जय श्री", "નમસ્તે", "જય શ્રી", "ਨਮਸਤੇ", "ਸਤ ਸ੍ਰੀ ਅਕਾਲ"],
    answer: (l) => ({ text: UI.hello[l] }),
  },
  {
    id: "thanks",
    keys: ["thank", "thanks", "dhanyavad", "shukriya", "धन्यवाद", "शुक्रिया", "આભાર", "ਧੰਨਵਾਦ"],
    answer: (l) => ({ text: t("You're welcome. Jai Shri Ram!", "आपका स्वागत है। जय श्री राम!", "આપનું સ્વાગત છે. જય શ્રી રામ!", "ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ। ਜੈ ਸ਼੍ਰੀ ਰਾਮ!")[l] }),
  },
  {
    id: "hours",
    weight: 0.9, // "time" also appears in questions about classes and events, which should win
    chip: t("Timings", "समय", "સમય", "ਸਮਾਂ"),
    keys: ["open", "close", "closing", "timing", "timings", "hours", "time", "today", "kab", "khula", "समय", "खुल", "बंद", "कब", "સમય", "ખુલ", "બંધ", "ક્યારે", "ਸਮਾਂ", "ਖੁੱਲ", "ਬੰਦ", "ਕਦੋਂ"],
    answer: (l) => ({
      text: t(
        `The mandir is open every day, 8 am to 9 pm. Aarti is at ${aartiTimes}.`,
        `मंदिर हर दिन सुबह 8 बजे से रात 9 बजे तक खुला रहता है। आरती ${aartiTimes} को होती है।`,
        `મંદિર દરરોજ સવારે 8 થી રાત્રે 9 વાગ્યા સુધી ખુલ્લું રહે છે. આરતી ${aartiTimes} વાગ્યે થાય છે.`,
        `ਮੰਦਰ ਹਰ ਰੋਜ਼ ਸਵੇਰੇ 8 ਵਜੇ ਤੋਂ ਰਾਤ 9 ਵਜੇ ਤੱਕ ਖੁੱਲ੍ਹਾ ਰਹਿੰਦਾ ਹੈ। ਆਰਤੀ ${aartiTimes} ਵਜੇ ਹੁੰਦੀ ਹੈ।`,
      )[l],
    }),
  },
  {
    id: "aarti",
    keys: ["aarti", "arti", "आरती", "આરતી", "ਆਰਤੀ"],
    weight: 2,
    answer: (l) => ({
      text: t(
        `Aarti is three times a day: ${aartiTimes}. The mandir is open 8 am to 9 pm.`,
        `आरती दिन में तीन बार होती है: ${aartiTimes}। मंदिर सुबह 8 से रात 9 बजे तक खुला है।`,
        `આરતી દિવસમાં ત્રણ વખત થાય છે: ${aartiTimes}. મંદિર સવારે 8 થી રાત્રે 9 વાગ્યા સુધી ખુલ્લું છે.`,
        `ਆਰਤੀ ਦਿਨ ਵਿੱਚ ਤਿੰਨ ਵਾਰ ਹੁੰਦੀ ਹੈ: ${aartiTimes}। ਮੰਦਰ ਸਵੇਰੇ 8 ਤੋਂ ਰਾਤ 9 ਵਜੇ ਤੱਕ ਖੁੱਲ੍ਹਾ ਹੈ।`,
      )[l],
    }),
  },
  {
    id: "address",
    chip: t("Address", "पता", "સરનામું", "ਪਤਾ"),
    keys: ["where", "address", "location", "directions", "direction", "map", "located", "kahan", "kaha", "पता", "कहाँ", "कहां", "रास्ता", "સરનામું", "ક્યાં", "રસ્તો", "ਪਤਾ", "ਕਿੱਥੇ", "ਰਸਤਾ"],
    answer: (l) => ({
      text: t(
        `We're at ${settings.address}.`,
        `मंदिर का पता है: ${settings.address}।`,
        `મંદિરનું સરનામું: ${settings.address}.`,
        `ਮੰਦਰ ਦਾ ਪਤਾ: ${settings.address}।`,
      )[l],
      links: [{ label: L.map[l], href: settings.mapsUrl }],
    }),
  },
  {
    id: "parking",
    keys: ["park", "parking", "lot", "पार्किंग", "પાર્કિંગ", "ਪਾਰਕਿੰਗ"],
    weight: 3,
    answer: (l) => ({
      text: t(
        "Park in the mandir lot first. When it's full, there's extra parking at David Suzuki School, Terramoto Park, McClure School (recommended) and the 8975 Chinguacousy Road plaza. Please don't block driveways or fire routes.",
        "पहले मंदिर की पार्किंग में गाड़ी लगाएँ। भर जाने पर David Suzuki School, Terramoto Park, McClure School (सबसे अच्छा) और 8975 Chinguacousy Road प्लाज़ा में जगह है। कृपया ड्राइववे या फायर रूट न रोकें।",
        "પહેલા મંદિરના પાર્કિંગમાં ગાડી રાખો. ભરાઈ જાય તો David Suzuki School, Terramoto Park, McClure School (શ્રેષ્ઠ) અને 8975 Chinguacousy Road પ્લાઝામાં જગ્યા છે. કૃપા કરીને ડ્રાઇવવે કે ફાયર રૂટ રોકશો નહીં.",
        "ਪਹਿਲਾਂ ਮੰਦਰ ਦੀ ਪਾਰਕਿੰਗ ਵਿੱਚ ਗੱਡੀ ਲਗਾਓ। ਭਰ ਜਾਣ 'ਤੇ David Suzuki School, Terramoto Park, McClure School (ਸਭ ਤੋਂ ਵਧੀਆ) ਅਤੇ 8975 Chinguacousy Road ਪਲਾਜ਼ਾ ਵਿੱਚ ਥਾਂ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਡਰਾਈਵਵੇਅ ਜਾਂ ਫਾਇਰ ਰੂਟ ਨਾ ਰੋਕੋ।",
      )[l],
      links: [page(t("Parking on the Visit page", "पार्किंग की जानकारी", "પાર્કિંગની માહિતી", "ਪਾਰਕਿੰਗ ਦੀ ਜਾਣਕਾਰੀ"), "/visit#parking")(l)],
    }),
  },
  {
    id: "hall",
    chip: t("Book a Hall", "हॉल बुकिंग", "હોલ બુકિંગ", "ਹਾਲ ਬੁਕਿੰਗ"),
    keys: ["hall", "banquet", "venue", "rent", "rental", "reception", "party", "birthday", "baby shower", "हॉल", "हाल", "पार्टी", "जन्मदिन", "હોલ", "પાર્ટી", "જન્મદિવસ", "ਹਾਲ", "ਪਾਰਟੀ", "ਜਨਮਦਿਨ"],
    weight: 2,
    answer: (l) => ({
      text: t(
        "We have two halls, Kailash and Vaikunth, for weddings, receptions, birthdays and cultural events, with catering, sound, projector screens and dressing rooms. To book, send a request on the Halls page or contact the office for dates and details.",
        "हमारे पास दो हॉल हैं, कैलाश और वैकुण्ठ, शादी, रिसेप्शन, जन्मदिन और सांस्कृतिक कार्यक्रमों के लिए, साथ में कैटरिंग, साउंड, प्रोजेक्टर और ड्रेसिंग रूम। बुकिंग के लिए Halls पेज पर अनुरोध भेजें या तारीख़ और जानकारी के लिए कार्यालय से संपर्क करें।",
        "અમારી પાસે બે હોલ છે, કૈલાશ અને વૈકુંઠ, લગ્ન, રિસેપ્શન, જન્મદિવસ અને સાંસ્કૃતિક કાર્યક્રમો માટે, કેટરિંગ, સાઉન્ડ, પ્રોજેક્ટર અને ડ્રેસિંગ રૂમ સાથે. બુકિંગ માટે Halls પેજ પર વિનંતી મોકલો અથવા તારીખ અને વિગતો માટે કાર્યાલયનો સંપર્ક કરો.",
        "ਸਾਡੇ ਕੋਲ ਦੋ ਹਾਲ ਹਨ, ਕੈਲਾਸ਼ ਅਤੇ ਵੈਕੁੰਠ, ਵਿਆਹ, ਰਿਸੈਪਸ਼ਨ, ਜਨਮਦਿਨ ਅਤੇ ਸੱਭਿਆਚਾਰਕ ਸਮਾਗਮਾਂ ਲਈ, ਕੇਟਰਿੰਗ, ਸਾਊਂਡ, ਪ੍ਰੋਜੈਕਟਰ ਅਤੇ ਡਰੈਸਿੰਗ ਰੂਮ ਨਾਲ। ਬੁਕਿੰਗ ਲਈ Halls ਪੰਨੇ 'ਤੇ ਬੇਨਤੀ ਭੇਜੋ ਜਾਂ ਤਾਰੀਖ਼ ਅਤੇ ਵੇਰਵਿਆਂ ਲਈ ਦਫ਼ਤਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",
      )[l],
      links: [page(t("Request a hall", "हॉल का अनुरोध", "હોલની વિનંતી", "ਹਾਲ ਦੀ ਬੇਨਤੀ"), "/halls#request")(l), callLink(l)],
    }),
  },
  {
    id: "puja",
    chip: t("Book a Puja", "पूजा बुकिंग", "પૂજા બુકિંગ", "ਪੂਜਾ ਬੁਕਿੰਗ"),
    keys: ["puja", "pooja", "havan", "hawan", "pandit", "panditji", "abhishek", "rudra", "vehicle", "car puja", "path", "पूजा", "पंडित", "हवन", "अभिषेक", "પૂજા", "પંડિત", "હવન", "અભિષેક", "ਪੂਜਾ", "ਪੰਡਿਤ", "ਹਵਨ"],
    answer: (l) => ({
      text:
        t(
          "Our pandits perform these at the mandir or at your home:",
          "हमारे पंडितजी ये पूजाएँ मंदिर में या आपके घर पर करते हैं:",
          "અમારા પંડિતજી આ પૂજાઓ મંદિરમાં અથવા તમારા ઘરે કરે છે:",
          "ਸਾਡੇ ਪੰਡਿਤ ਜੀ ਇਹ ਪੂਜਾ ਮੰਦਰ ਵਿੱਚ ਜਾਂ ਤੁਹਾਡੇ ਘਰ ਕਰਦੇ ਹਨ:",
        )[l] +
        "\n" +
        services.map((s) => `• ${s.name}`).join("\n") +
        "\n" +
        t(
          "To book, contact the office and they'll help you choose a date.",
          "बुकिंग के लिए कार्यालय से संपर्क करें, वे तारीख़ चुनने में मदद करेंगे।",
          "બુકિંગ માટે કાર્યાલયનો સંપર્ક કરો, તેઓ તારીખ પસંદ કરવામાં મદદ કરશે.",
          "ਬੁਕਿੰਗ ਲਈ ਦਫ਼ਤਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ, ਉਹ ਤਾਰੀਖ਼ ਚੁਣਨ ਵਿੱਚ ਮਦਦ ਕਰਨਗੇ।",
        )[l],
      links: [callLink(l), mailLink(l, "Puja booking")],
    }),
  },
  {
    id: "vivah",
    keys: ["wedding", "marriage", "vivah", "shaadi", "shadi", "विवाह", "शादी", "લગ્ન", "વિવાહ", "ਵਿਆਹ"],
    weight: 2,
    answer: (l) => ({
      text: t(
        "Panditji performs the Vivah Sanskar, and our halls host the wedding and reception. Contact the office to plan the date, puja and hall together.",
        "पंडितजी विवाह संस्कार करवाते हैं, और हमारे हॉल में शादी और रिसेप्शन हो सकते हैं। तारीख़, पूजा और हॉल एक साथ तय करने के लिए कार्यालय से संपर्क करें।",
        "પંડિતજી વિવાહ સંસ્કાર કરાવે છે, અને અમારા હોલમાં લગ્ન અને રિસેપ્શન થઈ શકે છે. તારીખ, પૂજા અને હોલ સાથે નક્કી કરવા કાર્યાલયનો સંપર્ક કરો.",
        "ਪੰਡਿਤ ਜੀ ਵਿਆਹ ਸੰਸਕਾਰ ਕਰਵਾਉਂਦੇ ਹਨ, ਅਤੇ ਸਾਡੇ ਹਾਲ ਵਿੱਚ ਵਿਆਹ ਅਤੇ ਰਿਸੈਪਸ਼ਨ ਹੋ ਸਕਦੇ ਹਨ। ਤਾਰੀਖ਼, ਪੂਜਾ ਅਤੇ ਹਾਲ ਇਕੱਠੇ ਤੈਅ ਕਰਨ ਲਈ ਦਫ਼ਤਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",
      )[l],
      links: [page(t("Request a hall", "हॉल का अनुरोध", "હોલની વિનંતી", "ਹਾਲ ਦੀ ਬੇਨਤੀ"), "/halls#request")(l), callLink(l)],
    }),
  },
  {
    id: "jyotish",
    keys: ["jyotish", "astrology", "astrologer", "horoscope", "kundli", "kundali", "birth chart", "ज्योतिष", "कुंडली", "जन्मपत्री", "જ્યોતિષ", "કુંડળી", "ਜੋਤਿਸ਼", "ਕੁੰਡਲੀ"],
    weight: 3,
    answer: (l) => ({
      text: t(
        "Dr. Yudhishthir Dhanrajh offers Jyotish (birth chart readings). Contact the office to book a time with him.",
        "डॉ. युधिष्ठिर धनराज ज्योतिष (कुंडली) देखते हैं। उनसे समय लेने के लिए कार्यालय से संपर्क करें।",
        "ડૉ. યુધિષ્ઠિર ધનરાજ જ્યોતિષ (કુંડળી) જુએ છે. તેમનો સમય લેવા કાર્યાલયનો સંપર્ક કરો.",
        "ਡਾ. ਯੁਧਿਸ਼ਠਿਰ ਧਨਰਾਜ ਜੋਤਿਸ਼ (ਕੁੰਡਲੀ) ਦੇਖਦੇ ਹਨ। ਉਨ੍ਹਾਂ ਤੋਂ ਸਮਾਂ ਲੈਣ ਲਈ ਦਫ਼ਤਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",
      )[l],
      links: [callLink(l), mailLink(l, "Jyotish appointment")],
    }),
  },
  {
    id: "chowki",
    keys: ["chowki", "chauki", "jagran", "jagrata", "चौकी", "जगराता", "ચોકી", "જાગરણ", "ਚੌਕੀ", "ਜਗਰਾਤਾ"],
    weight: 3,
    answer: (l) => ({
      text: t(
        "Mata Ji Chowki can be booked for your family: bhajans, dance, aarti and bhojan. Contact the office for dates.",
        "माता जी की चौकी आपके परिवार के लिए बुक की जा सकती है: भजन, नृत्य, आरती और भोजन। तारीख़ के लिए कार्यालय से संपर्क करें।",
        "માતાજીની ચોકી તમારા પરિવાર માટે બુક કરી શકાય છે: ભજન, નૃત્ય, આરતી અને ભોજન. તારીખ માટે કાર્યાલયનો સંપર્ક કરો.",
        "ਮਾਤਾ ਜੀ ਦੀ ਚੌਕੀ ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਲਈ ਬੁੱਕ ਕੀਤੀ ਜਾ ਸਕਦੀ ਹੈ: ਭਜਨ, ਨਾਚ, ਆਰਤੀ ਅਤੇ ਭੋਜਨ। ਤਾਰੀਖ਼ ਲਈ ਦਫ਼ਤਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",
      )[l],
      links: [callLink(l)],
    }),
  },
  {
    id: "weekly",
    chip: t("Weekly Programs", "साप्ताहिक कार्यक्रम", "સાપ્તાહિક કાર્યક્રમ", "ਹਫ਼ਤਾਵਾਰੀ ਪ੍ਰੋਗਰਾਮ"),
    keys: ["weekly", "satsang", "sunday", "monday", "tuesday", "saturday", "purnima", "full moon", "kirtan", "सत्संग", "रविवार", "सोमवार", "मंगलवार", "शनिवार", "पूर्णिमा", "સત્સંગ", "રવિવાર", "સોમવાર", "મંગળવાર", "શનિવાર", "પૂર્ણિમા", "ਸਤਿਸੰਗ", "ਐਤਵਾਰ", "ਸੋਮਵਾਰ", "ਮੰਗਲਵਾਰ", "ਸ਼ਨੀਵਾਰ", "ਪੂਰਨਮਾਸ਼ੀ"],
    answer: (l) => ({
      text:
        t("Every week at the mandir:", "मंदिर में हर हफ़्ते:", "મંદિરમાં દર અઠવાડિયે:", "ਮੰਦਰ ਵਿੱਚ ਹਰ ਹਫ਼ਤੇ:")[l] +
        "\n" +
        weeklyPrograms.map((p) => `• ${DAYS[p.day]?.[l] ?? p.day}, ${range(p.time)}: ${l === "en" ? p.title : `${p.devanagari} (${p.title})`}`).join("\n"),
      links: [page(t("See all events", "सभी कार्यक्रम देखें", "બધા કાર્યક્રમો જુઓ", "ਸਾਰੇ ਸਮਾਗਮ ਵੇਖੋ"), "/events")(l)],
    }),
  },
  {
    id: "events",
    chip: t("Upcoming Events", "आगामी कार्यक्रम", "આગામી કાર્યક્રમો", "ਆਉਣ ਵਾਲੇ ਸਮਾਗਮ"),
    keys: ["event", "events", "upcoming", "festival", "festivals", "utsav", "whats on", "what's on", "coming up", "next", "inauguration", "balaji", "उत्सव", "त्योहार", "आगामी", "कार्यक्रम", "ઉત્સવ", "તહેવાર", "આગામી", "કાર્યક્રમ", "ਤਿਉਹਾਰ", "ਸਮਾਗਮ", "ਆਉਣ ਵਾਲੇ"],
    answer: (l) => ({
      text:
        t("Coming up at the mandir:", "मंदिर में आगामी कार्यक्रम:", "મંદિરમાં આગામી કાર્યક્રમો:", "ਮੰਦਰ ਵਿੱਚ ਆਉਣ ਵਾਲੇ ਸਮਾਗਮ:")[l] +
        "\n" +
        events.map((e) => `• ${e.title}${e.when ? `: ${e.when}` : ""}`).join("\n") +
        "\n" +
        t(
          "New dates are posted on our WhatsApp channel.",
          "नई तारीख़ें हमारे WhatsApp चैनल पर आती हैं।",
          "નવી તારીખો અમારી WhatsApp ચેનલ પર આવે છે.",
          "ਨਵੀਆਂ ਤਾਰੀਖ਼ਾਂ ਸਾਡੇ WhatsApp ਚੈਨਲ 'ਤੇ ਆਉਂਦੀਆਂ ਹਨ।",
        )[l],
      links: [
        page(t("See all events", "सभी कार्यक्रम देखें", "બધા કાર્યક્રમો જુઓ", "ਸਾਰੇ ਸਮਾਗਮ ਵੇਖੋ"), "/events")(l),
        { label: "WhatsApp", href: settings.social.whatsapp },
      ],
    }),
  },
  {
    id: "sundarkand",
    keys: ["sundarkand", "sundar kand", "sunderkand", "sundarkaand", "सुंदरकांड", "सुन्दरकाण्ड", "सुंदर कांड", "સુંદરકાંડ", "ਸੁੰਦਰਕਾਂਡ"],
    weight: 4,
    answer: (l) => ({
      text: t(
        "Sundarkand Path happens every month: the whole hall chants together, with puja for sponsoring families and bhojan for everyone. Join the WhatsApp group for dates and the lyrics.",
        "सुंदरकांड पाठ हर महीने होता है: पूरा हॉल एक साथ पाठ करता है, प्रायोजक परिवारों के लिए पूजा और सबके लिए भोजन। तारीख़ों और पाठ के लिए WhatsApp ग्रुप से जुड़ें।",
        "સુંદરકાંડ પાઠ દર મહિને થાય છે: આખો હોલ સાથે પાઠ કરે છે, પ્રાયોજક પરિવારો માટે પૂજા અને બધા માટે ભોજન. તારીખો અને પાઠ માટે WhatsApp ગ્રુપમાં જોડાઓ.",
        "ਸੁੰਦਰਕਾਂਡ ਪਾਠ ਹਰ ਮਹੀਨੇ ਹੁੰਦਾ ਹੈ: ਪੂਰਾ ਹਾਲ ਇਕੱਠੇ ਪਾਠ ਕਰਦਾ ਹੈ, ਸਪਾਂਸਰ ਪਰਿਵਾਰਾਂ ਲਈ ਪੂਜਾ ਅਤੇ ਸਭ ਲਈ ਭੋਜਨ। ਤਾਰੀਖ਼ਾਂ ਅਤੇ ਪਾਠ ਲਈ WhatsApp ਗਰੁੱਪ ਨਾਲ ਜੁੜੋ।",
      )[l],
      links: [
        { label: t("Join the Sundarkand group", "सुंदरकांड ग्रुप से जुड़ें", "સુંદરકાંડ ગ્રુપમાં જોડાઓ", "ਸੁੰਦਰਕਾਂਡ ਗਰੁੱਪ ਨਾਲ ਜੁੜੋ")[l], href: settings.sundarkandWhatsapp },
        ...settings.sundarkandPdfs.map((p) => ({ label: `${t("Path", "पाठ", "પાઠ", "ਪਾਠ")[l]}: ${p.label}`, href: p.href })),
      ],
    }),
  },
  {
    id: "bhajan",
    keys: ["bhajan", "bhajans", "jamming", "jam", "music night", "kirtan night", "भजन", "ભજન", "ਭਜਨ"],
    weight: 3,
    answer: (l) => ({
      text: t(
        "Bhajan jamming is an open night of bhajans with harmonium, dholak and tabla. Sing along or bring an instrument. Dates are posted on our WhatsApp channel.",
        "भजन जैमिंग हारमोनियम, ढोलक और तबले के साथ भजनों की एक खुली शाम है। साथ गाइए या अपना वाद्य लाइए। तारीख़ें WhatsApp चैनल पर आती हैं।",
        "ભજન જેમિંગ હાર્મોનિયમ, ઢોલક અને તબલા સાથે ભજનોની ખુલ્લી સાંજ છે. સાથે ગાઓ અથવા તમારું વાદ્ય લાવો. તારીખો WhatsApp ચેનલ પર આવે છે.",
        "ਭਜਨ ਜੈਮਿੰਗ ਹਾਰਮੋਨੀਅਮ, ਢੋਲਕ ਅਤੇ ਤਬਲੇ ਨਾਲ ਭਜਨਾਂ ਦੀ ਖੁੱਲ੍ਹੀ ਸ਼ਾਮ ਹੈ। ਨਾਲ ਗਾਓ ਜਾਂ ਆਪਣਾ ਸਾਜ਼ ਲਿਆਓ। ਤਾਰੀਖ਼ਾਂ WhatsApp ਚੈਨਲ 'ਤੇ ਆਉਂਦੀਆਂ ਹਨ।",
      )[l],
      links: [{ label: "WhatsApp", href: settings.social.whatsapp }],
    }),
  },
  {
    id: "classes",
    chip: t("Classes", "कक्षाएँ", "વર્ગો", "ਕਲਾਸਾਂ"),
    keys: ["class", "classes", "course", "learn", "lesson", "lessons", "teach", "school", "dance", "music", "कक्षा", "क्लास", "सीख", "नृत्य", "संगीत", "વર્ગ", "ક્લાસ", "શીખ", "નૃત્ય", "સંગીત", "ਕਲਾਸ", "ਸਿੱਖ", "ਨਾਚ", "ਸੰਗੀਤ", ...CLASS_KEYS.flatMap((c) => c.keys)],
    answer: (l, text) => {
      const lower = text.toLowerCase();
      const picked = CLASS_KEYS.filter((c) => c.keys.some((k) => lower.includes(k)));
      const list = (picked.length ? picked.map((c) => c.title) : classes.map((c) => c.title)).map((title) => `• ${classLine(title)}`).join("\n");
      return {
        text:
          (picked.length
            ? t("Here's what I have:", "यह जानकारी है:", "આ માહિતી છે:", "ਇਹ ਜਾਣਕਾਰੀ ਹੈ:")
            : t("Classes running now at Triveni Vidya:", "त्रिवेणी विद्या में चल रही कक्षाएँ:", "ત્રિવેણી વિદ્યામાં ચાલતા વર્ગો:", "ਤ੍ਰਿਵੇਣੀ ਵਿਦਿਆ ਵਿੱਚ ਚੱਲ ਰਹੀਆਂ ਕਲਾਸਾਂ:"))[l] +
          "\n" +
          list +
          "\n" +
          t(
            "Register online with the class form. For fees or questions, contact the office.",
            "कक्षा फ़ॉर्म से ऑनलाइन रजिस्टर करें। फ़ीस या प्रश्नों के लिए कार्यालय से संपर्क करें।",
            "વર્ગ ફોર્મથી ઓનલાઇન નોંધણી કરો. ફી અથવા પ્રશ્નો માટે કાર્યાલયનો સંપર્ક કરો.",
            "ਕਲਾਸ ਫ਼ਾਰਮ ਨਾਲ ਔਨਲਾਈਨ ਰਜਿਸਟਰ ਕਰੋ। ਫ਼ੀਸ ਜਾਂ ਸਵਾਲਾਂ ਲਈ ਦਫ਼ਤਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",
          )[l],
        links: [
          { label: t("Register online", "ऑनलाइन रजिस्टर करें", "ઓનલાઇન નોંધણી", "ਔਨਲਾਈਨ ਰਜਿਸਟਰ ਕਰੋ")[l], href: settings.classForm },
          page(t("See all classes", "सभी कक्षाएँ देखें", "બધા વર્ગો જુઓ", "ਸਾਰੀਆਂ ਕਲਾਸਾਂ ਵੇਖੋ"), "/learn")(l),
          mailLink(l, "Class registration"),
        ],
      };
    },
  },
  {
    id: "donate",
    chip: t("Donate or Sponsor", "दान या प्रायोजन", "દાન અથવા પ્રાયોજન", "ਦਾਨ ਜਾਂ ਸਪਾਂਸਰ"),
    keys: ["donate", "donation", "donations", "sponsor", "sponsorship", "give", "daan", "dan", "seva", "दान", "प्रायोजक", "प्रायोजन", "दक्षिणा", "દાન", "પ્રાયોજક", "ਦਾਨ", "ਸਪਾਂਸਰ"],
    weight: 2,
    answer: (l) => ({
      text: t(
        `You can donate or sponsor a program for your family. For details, email ${settings.email} or call ${settings.phone}.`,
        `आप दान कर सकते हैं या अपने परिवार की ओर से कोई कार्यक्रम प्रायोजित कर सकते हैं। जानकारी के लिए ${settings.email} पर ईमेल करें या ${settings.phone} पर कॉल करें।`,
        `તમે દાન કરી શકો છો અથવા તમારા પરિવાર તરફથી કોઈ કાર્યક્રમ પ્રાયોજિત કરી શકો છો. વિગતો માટે ${settings.email} પર ઇમેઇલ કરો અથવા ${settings.phone} પર કૉલ કરો.`,
        `ਤੁਸੀਂ ਦਾਨ ਕਰ ਸਕਦੇ ਹੋ ਜਾਂ ਆਪਣੇ ਪਰਿਵਾਰ ਵੱਲੋਂ ਕੋਈ ਪ੍ਰੋਗਰਾਮ ਸਪਾਂਸਰ ਕਰ ਸਕਦੇ ਹੋ। ਵੇਰਵਿਆਂ ਲਈ ${settings.email} 'ਤੇ ਈਮੇਲ ਕਰੋ ਜਾਂ ${settings.phone} 'ਤੇ ਕਾਲ ਕਰੋ।`,
      )[l],
      links: [page(t("Ways to give", "दान के तरीके", "દાનની રીતો", "ਦਾਨ ਦੇ ਤਰੀਕੇ"), "/get-involved#donate")(l), callLink(l)],
    }),
  },
  {
    id: "volunteer",
    keys: ["volunteer", "volunteering", "sevadar", "sewadar", "help out", "स्वयंसेवक", "सेवादार", "सेवा करना", "સ્વયંસેવક", "સેવાદાર", "ਸੇਵਾਦਾਰ", "ਵਲੰਟੀਅਰ"],
    weight: 3,
    answer: (l) => ({
      text: t(
        `We'd love your help! Sign up once on the volunteer form, watch the short orientation video, then come to any program and check in at reception. Sign in and out in the log book each time if you need hours.`,
        `आपकी सेवा का स्वागत है! एक बार स्वयंसेवक फ़ॉर्म भरें, छोटा ओरिएंटेशन वीडियो देखें, फिर किसी भी कार्यक्रम में आकर रिसेप्शन पर बताएँ। घंटे चाहिए तो हर बार लॉग बुक में आने और जाने का समय लिखें।`,
        `તમારી સેવાનું સ્વાગત છે! એક વાર સ્વયંસેવક ફોર્મ ભરો, ટૂંકો ઓરિએન્ટેશન વીડિયો જુઓ, પછી કોઈપણ કાર્યક્રમમાં આવીને રિસેપ્શન પર જણાવો. કલાકો જોઈએ તો દર વખતે લોગ બુકમાં આવવા-જવાનો સમય લખો.`,
        `ਤੁਹਾਡੀ ਸੇਵਾ ਦਾ ਸੁਆਗਤ ਹੈ! ਇੱਕ ਵਾਰ ਵਲੰਟੀਅਰ ਫ਼ਾਰਮ ਭਰੋ, ਛੋਟੀ ਓਰੀਐਂਟੇਸ਼ਨ ਵੀਡੀਓ ਦੇਖੋ, ਫਿਰ ਕਿਸੇ ਵੀ ਪ੍ਰੋਗਰਾਮ ਵਿੱਚ ਆ ਕੇ ਰਿਸੈਪਸ਼ਨ 'ਤੇ ਦੱਸੋ। ਘੰਟੇ ਚਾਹੀਦੇ ਹੋਣ ਤਾਂ ਹਰ ਵਾਰ ਲੌਗ ਬੁੱਕ ਵਿੱਚ ਆਉਣ-ਜਾਣ ਦਾ ਸਮਾਂ ਲਿਖੋ।`,
      )[l],
      links: [
        { label: "Volunteer form", href: settings.volunteerForm },
        { label: "Orientation", href: "/get-involved#orientation" },
        { label: "WhatsApp", href: settings.social.whatsappVolunteers },
      ],
    }),
  },
  {
    id: "live",
    keys: ["live", "youtube", "stream", "streaming", "watch", "online", "लाइव", "ऑनलाइन", "લાઇવ", "ઓનલાઇન", "ਲਾਈਵ", "ਔਨਲਾਈਨ"],
    weight: 2,
    answer: (l) => ({
      text: t(
        "Programs are streamed live on the mandir's YouTube channel, and you can rewatch them any time.",
        "कार्यक्रम मंदिर के YouTube चैनल पर लाइव दिखाए जाते हैं, और आप उन्हें कभी भी दोबारा देख सकते हैं।",
        "કાર્યક્રમો મંદિરની YouTube ચેનલ પર લાઇવ બતાવવામાં આવે છે, અને તમે તેને ગમે ત્યારે ફરી જોઈ શકો છો.",
        "ਪ੍ਰੋਗਰਾਮ ਮੰਦਰ ਦੇ YouTube ਚੈਨਲ 'ਤੇ ਲਾਈਵ ਦਿਖਾਏ ਜਾਂਦੇ ਹਨ, ਅਤੇ ਤੁਸੀਂ ਉਨ੍ਹਾਂ ਨੂੰ ਕਦੇ ਵੀ ਦੁਬਾਰਾ ਵੇਖ ਸਕਦੇ ਹੋ।",
      )[l],
      links: [{ label: "YouTube", href: settings.social.youtube }],
    }),
  },
  {
    id: "updates",
    keys: ["newsletter", "updates", "update", "whatsapp", "subscribe", "mailing list", "news", "समाचार", "न्यूज़लेटर", "સમાચાર", "ન્યૂઝલેટર", "ਖ਼ਬਰਾਂ", "ਨਿਊਜ਼ਲੈਟਰ"],
    answer: (l) => ({
      text: t(
        "Join the WhatsApp channel for updates, or sign up for the newsletter at the bottom of any page.",
        "ताज़ा जानकारी के लिए WhatsApp चैनल से जुड़ें, या किसी भी पेज के नीचे न्यूज़लेटर के लिए साइन अप करें।",
        "તાજી માહિતી માટે WhatsApp ચેનલમાં જોડાઓ, અથવા કોઈ પણ પેજના તળિયે ન્યૂઝલેટર માટે સાઇન અપ કરો.",
        "ਤਾਜ਼ਾ ਜਾਣਕਾਰੀ ਲਈ WhatsApp ਚੈਨਲ ਨਾਲ ਜੁੜੋ, ਜਾਂ ਕਿਸੇ ਵੀ ਪੰਨੇ ਦੇ ਹੇਠਾਂ ਨਿਊਜ਼ਲੈਟਰ ਲਈ ਸਾਈਨ ਅੱਪ ਕਰੋ।",
      )[l],
      links: [{ label: "WhatsApp", href: settings.social.whatsapp }],
    }),
  },
  {
    id: "contact",
    chip: t("Contact", "संपर्क", "સંપર્ક", "ਸੰਪਰਕ"),
    keys: ["contact", "phone", "call", "email", "number", "reception", "office", "talk to", "संपर्क", "फोन", "फ़ोन", "नंबर", "ईमेल", "कार्यालय", "સંપર્ક", "ફોન", "નંબર", "ઇમેઇલ", "કાર્યાલય", "ਸੰਪਰਕ", "ਫ਼ੋਨ", "ਫੋਨ", "ਨੰਬਰ", "ਈਮੇਲ", "ਦਫ਼ਤਰ"],
    answer: (l) => ({
      text: t(
        `Call reception at ${settings.phone} or email ${settings.email}. The mandir is open every day, 8 am to 9 pm.`,
        `रिसेप्शन को ${settings.phone} पर कॉल करें या ${settings.email} पर ईमेल करें। मंदिर हर दिन सुबह 8 से रात 9 बजे तक खुला है।`,
        `રિસેપ્શનને ${settings.phone} પર કૉલ કરો અથવા ${settings.email} પર ઇમેઇલ કરો. મંદિર દરરોજ સવારે 8 થી રાત્રે 9 વાગ્યા સુધી ખુલ્લું છે.`,
        `ਰਿਸੈਪਸ਼ਨ ਨੂੰ ${settings.phone} 'ਤੇ ਕਾਲ ਕਰੋ ਜਾਂ ${settings.email} 'ਤੇ ਈਮੇਲ ਕਰੋ। ਮੰਦਰ ਹਰ ਰੋਜ਼ ਸਵੇਰੇ 8 ਤੋਂ ਰਾਤ 9 ਵਜੇ ਤੱਕ ਖੁੱਲ੍ਹਾ ਹੈ।`,
      )[l],
      links: [callLink(l), mailLink(l)],
    }),
  },
];

export const chips = INTENTS.filter((i) => i.chip).map((i) => ({ id: i.id, label: i.chip! }));

/** Lowercased text, with Latin words split out so "hi" doesn't match inside "this". */
function normalise(text: string) {
  const lower = text.toLowerCase().replace(/[’']/g, "'");
  const words = new Set(lower.match(/[a-z']+/g) ?? []);
  return { lower, words };
}

function hits(keys: string[], { lower, words }: ReturnType<typeof normalise>) {
  let n = 0;
  for (const k of keys) {
    if (/^[a-z']+$/.test(k)) {
      if (words.has(k) || (k.length > 4 && lower.includes(k))) n++;
    } else if (lower.includes(k)) n++;
  }
  return n;
}

function bestIntent(text: string) {
  const n = normalise(text);
  let best: { intent: Intent; score: number; hits: number } | null = null;
  let topics = 0;
  const scores: number[] = [];
  for (const intent of INTENTS) {
    const h = hits(intent.keys, n);
    if (!h) continue;
    if (intent.id !== "greet" && intent.id !== "thanks") topics++;
    // greetings and thanks only win when nothing more useful matched
    const base = intent.id === "greet" || intent.id === "thanks" ? 0.5 : 1;
    const score = h * base * (intent.weight ?? 1);
    scores.push(score);
    if (!best || score > best.score) best = { intent, score, hits: h };
  }
  const runnerUp = scores.sort((a, b) => b - a)[1] ?? 0;
  return { best, topics, runnerUp, words: text.trim().split(/\s+/).length };
}

/** Answer a typed question. */
export function answer(text: string, l: Lang): Reply {
  const { best } = bestIntent(text);
  return best ? best.intent.answer(l, text) : fallback(l);
}

/**
 * A scripted answer when the question clearly matches one topic, so the AI (and its cost) is saved for
 * questions the script can't answer well. Returns null when the AI should answer.
 */
export function confidentAnswer(text: string, l: Lang): Reply | null {
  const { best, topics, runnerUp, words } = bestIntent(text);
  if (!best) return null;
  const id = best.intent.id;
  // dates of upcoming events change, so "when is the next..." questions go to the AI, which reads the current flyers
  if (["events", "bhajan", "sundarkand", "chowki", "updates"].includes(id) && /\b(when|next|date|upcoming|this (week|month))\b/i.test(text)) return null;
  // a plain "hi" or "thank you"
  if ((id === "greet" || id === "thanks") && topics === 0 && words <= 6) return best.intent.answer(l, text);
  // short questions where one topic clearly wins, like "aarti timings" or "where do I park"
  if (words <= 8 && (topics === 1 || best.score >= runnerUp * 1.5)) return best.intent.answer(l, text);
  return null;
}

/** Answer a topic button. */
export function answerTopic(id: string, l: Lang): Reply {
  const intent = INTENTS.find((i) => i.id === id);
  return intent ? intent.answer(l, "") : fallback(l);
}

export const helloReply = (l: Lang): Reply => ({ text: UI.hello[l] });

/** Call and email buttons to attach to an AI answer that points people to the office. */
export function officeLinks(text: string, l: Lang): Link[] {
  return text.includes(settings.phone) || text.includes(settings.email) ? [callLink(l), mailLink(l)] : [];
}
