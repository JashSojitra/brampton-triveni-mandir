// Reads a date and time out of the "When" line people already type, e.g.
// "Saturday, January 9 · 6 to 8 pm", "Jan 23, 6:00–8:00 PM", "9th Jan 2027, 5pm" or "2027-02-12 5-9:30pm".
// Returns Toronto wall-clock times as "YYYY-MM-DDTHH:MM", ready for a datetime-local box.

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_RE = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?";
const DAY_RE = "(\\d{1,2})(?:st|nd|rd|th)?";

export type ParsedWhen = { date: string; start?: string; end?: string };

const pad = (n: number) => String(n).padStart(2, "0");

function findDate(t: string, today: string): string | null {
  const iso = t.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  let m = t.match(new RegExp(`\\b${MONTH_RE}\\s+${DAY_RE}\\b(?:,?\\s*(20\\d{2}))?`, "i"));
  let month: number, day: number, year: number | undefined;
  if (m) {
    month = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase());
    day = Number(m[2]);
    year = m[3] ? Number(m[3]) : undefined;
  } else {
    m = t.match(new RegExp(`\\b${DAY_RE}\\s+(?:of\\s+)?${MONTH_RE}(?:,?\\s*(20\\d{2}))?`, "i"));
    if (!m) return null;
    day = Number(m[1]);
    month = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase());
    year = m[3] ? Number(m[3]) : undefined;
  }
  if (month < 0 || day < 1 || day > 31) return null;
  if (!year) {
    // no year written: the next time that date comes round (a day's grace for today's events)
    const [ty, tm, td] = today.split("-").map(Number);
    year = month + 1 < tm || (month + 1 === tm && day < td - 1) ? ty + 1 : ty;
  }
  const d = new Date(Date.UTC(year, month, day));
  if (d.getUTCMonth() !== month) return null;
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

type T = { h: number; m: number; mer?: "am" | "pm" };

const TIME = "(\\d{1,2})(?:[:.](\\d{2}))?\\s*(a\\.?m\\.?|p\\.?m\\.?|noon)?";

function to24({ h, m, mer }: T): [number, number] | null {
  if (h > 23 || m > 59) return null;
  if (mer === "pm" && h < 12) h += 12;
  if (mer === "am" && h === 12) h = 0;
  return [h, m];
}

function read(hh: string, mm?: string, mer?: string): T {
  const x = mer?.toLowerCase().replace(/\./g, "");
  return { h: Number(hh), m: Number(mm ?? 0), mer: x === "noon" ? "pm" : x === "am" || x === "pm" ? x : undefined };
}

function findTimes(t: string): { start: [number, number]; end?: [number, number] } | null {
  // take the date out first so "Jan 9" isn't read as 9 o'clock
  const s = t
    .replace(new RegExp(`\\b${MONTH_RE}\\s+${DAY_RE}(?:,?\\s*20\\d{2})?`, "gi"), " ")
    .replace(new RegExp(`\\b${DAY_RE}\\s+(?:of\\s+)?${MONTH_RE}(?:,?\\s*20\\d{2})?`, "gi"), " ")
    .replace(/\b20\d{2}-\d{2}-\d{2}\b/g, " ");
  const range = s.match(new RegExp(`\\b${TIME}\\s*(?:-|–|—|to|until|till)\\s*${TIME}`, "i"));
  if (range) {
    const a = read(range[1], range[2], range[3]);
    const b = read(range[4], range[5], range[6]);
    if (!a.mer && !b.mer && !range[2] && !range[5]) return null; // "3-4" alone is too vague
    if (!b.mer) b.mer = a.mer;
    if (!a.mer) {
      a.mer = b.mer;
      // "11 to 1 pm" means 11 am
      const a24 = to24(a), b24 = to24(b);
      if (a24 && b24 && a24[0] * 60 + a24[1] > b24[0] * 60 + b24[1]) a.mer = "am";
    }
    const start = to24(a), end = to24(b);
    if (!start) return null;
    return { start, end: end ?? undefined };
  }
  const one = s.match(new RegExp(`\\b(\\d{1,2})(?:[:.](\\d{2}))?\\s*(a\\.?m\\.?|p\\.?m\\.?)`, "i"));
  if (one) {
    const start = to24(read(one[1], one[2], one[3]));
    return start ? { start } : null;
  }
  if (/\bnoon\b/i.test(s)) return { start: [12, 0] };
  return null;
}

export function parseWhen(text: string, today: string): ParsedWhen | null {
  if (!text) return null;
  const date = findDate(text, today);
  if (!date) return null;
  const times = findTimes(text);
  if (!times) return { date };
  const fmt = ([h, m]: [number, number]) => `${date}T${pad(h)}:${pad(m)}`;
  let end = times.end ? fmt(times.end) : undefined;
  if (end && end <= fmt(times.start)) end = undefined;
  return { date, start: fmt(times.start), end };
}
