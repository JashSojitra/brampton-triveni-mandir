// Layout of the Triveni world. x runs west → east, z runs north → south, y is up.
// Brampton sits on the west bank, Guyana on the east, and the three rivers meet in the middle.

export type Station = {
  id: string;
  label: string;
  hint: string;
  pos: [number, number]; // x, z where the player stands to interact
  zone: "Brampton" | "The sangam" | "Guyana";
  color: string;
};

export const stations: Station[] = [
  { id: "mandir", label: "Brampton Triveni Mandir", hint: "Hours, aarti and visiting", pos: [-20, -1.2], zone: "Brampton", color: "#e6bc2e" },
  { id: "sundarkand", label: "Sundarkand Path", hint: "Monthly recitation for Hanuman Ji", pos: [-30, 3.5], zone: "Brampton", color: "#e8692e" },
  { id: "bhajan", label: "Bhajan jamming", hint: "Harmonium, dholak and tabla", pos: [-10.5, 6], zone: "Brampton", color: "#3e94b8" },
  { id: "chowki", label: "Mata Ji Chowki", hint: "Bhajans, dance and aarti for Mata Rani", pos: [-31, -6], zone: "Brampton", color: "#c2332b" },
  { id: "news", label: "Newsstand", hint: "Updates and newsletters", pos: [-11.5, -3], zone: "Brampton", color: "#8ca43e" },
  { id: "board", label: "Notice board", hint: "Events and announcements", pos: [-26, 11.6], zone: "Brampton", color: "#ab725f" },
  { id: "ashram", label: "Badrinaath Ashram", hint: "Spring Garden, Essequibo Coast, Guyana", pos: [15, -1], zone: "Guyana", color: "#e6bc2e" },
  { id: "shiva", label: "50 ft Bhagwan Shiva murti", hint: "The journey from 2017 to 2025", pos: [25, -1.5], zone: "Guyana", color: "#3e94b8" },
];

export const START: [number, number] = [-20, 15];
export const REACH = 3.2;

// Round obstacles the player walks around: [x, z, radius]
export const colliders: [number, number, number][] = [
  [-20, -6.5, 4.4], // Triveni Mandir
  [-24.5, -6.2, 2.6], // its lower wing
  [-30, 1, 1.9], // Sundarkand pavilion
  [-10.5, 9, 2.2], // bhajan stage
  [-31, -9, 2], // chowki canopy
  [-11.5, -5.5, 1.3], // newsstand
  [-26, 14, 1.5], // notice board
  [15, -6, 3.6], // ashram
  [25, -6, 3], // Shiva murti pedestal
];

export const WORLD_RADIUS = 46;

/** Rivers are water: the player can only cross the merged river on the bridge. */
export function inWater(x: number, z: number) {
  const onBridge = z > 3.2 && z < 8.8 && Math.abs(x) < 6;
  if (onBridge) return false;
  if (z < -4) return Math.abs(x) < 7.5 + (-4 - z) * 0.25; // three branches fan out to the north
  return Math.abs(x - z * 0.06) < 3.4; // one wide river flowing south
}

// Newsstand: updates and newsletters from the mandir. Becomes a Sanity "news" type later.
export const news = [
  { date: "December 2026", title: "Tirupati Balaji murti inauguration moves to winter", body: "The inauguration of the new Tirupati Balaji murti has been rescheduled. The new date will be shared on WhatsApp and here." },
  { date: "December 2026", title: "Baal Shiksha 2026–2027 registration is open", body: "Register at reception, by email or by phone. Registration $200, textbook $20, uniform $40." },
  { date: "This season", title: "New music classes: guitar, violin and sitar", body: "Guitar and sitar on Wednesdays, violin on Tuesdays. See the notice board for times and fees." },
  { date: "Every Sunday", title: "Ask a question with Yudhishthir Ji", body: "Send your questions about Hinduism, spirituality, scriptures or traditions and they'll be answered during the Sunday program." },
  { date: "Ongoing", title: "Parking when the lot is full", body: "Extra parking at McClure School (recommended), David Suzuki School, Terramoto Park and the 8975 Chinguacousy Road plaza." },
];
