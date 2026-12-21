// What the aarti timer and the "next at the mandir" timer run on.
// These are the defaults; once the database is connected they're edited at /admin/timers.

import { weeklyPrograms } from "./site";
import { sundarkand2027 } from "./whatsOn";

export type AartiTime = { label: string; time: string }; // "HH:MM", 24-hour
export type WeeklySlot = { title: string; dow: number; start: string; end: string; on: boolean }; // dow 0 = Sunday
export type DateSeries = { title: string; start: string; end: string; dates: string[] }; // dates "YYYY-MM-DD"

export type TimerSettings = { aarti: AartiTime[]; weekly: WeeklySlot[]; series: DateSeries[] };

export const defaultTimers: TimerSettings = {
  aarti: [
    { label: "Morning aarti", time: "08:00" },
    { label: "Midday aarti", time: "12:00" },
    { label: "Evening aarti", time: "19:00" },
  ],
  weekly: weeklyPrograms.filter((p) => p.slot).map((p) => ({ title: p.title, dow: p.slot!.dow, start: p.slot!.start, end: p.slot!.end, on: true })),
  series: [{ title: "Sundarkand Path", start: "17:00", end: "19:00", dates: sundarkand2027.map((d) => `2027-${d}`) }],
};

export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "19:00" → "7 pm", "08:30" → "8:30 am" */
export function fmtClock(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
}

/** "6:30 to 7:45 pm", or "9:30 am to 12 pm" when the halves differ. */
export function fmtRange(start: string, end: string) {
  const a = fmtClock(start), b = fmtClock(end);
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)} to ${b}` : `${a} to ${b}`;
}

const HM = /^([01]\d|2[0-3]):[0-5]\d$/;
const YMD = /^\d{4}-\d{2}-\d{2}$/;
const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

/** Keeps only well-formed entries, so a bad save can never break the clocks. Throws with a clear message on mistakes. */
export function cleanTimers(raw: unknown): TimerSettings {
  const r = (raw ?? {}) as Partial<Record<keyof TimerSettings, unknown[]>>;
  const aarti = (r.aarti ?? []).map((a) => a as AartiTime).map((a) => ({ label: text(a.label, 40), time: text(a.time, 5) }));
  for (const a of aarti) {
    if (!a.label) throw new Error("Every aarti needs a name.");
    if (!HM.test(a.time)) throw new Error(`Check the time for ${a.label}.`);
  }
  if (!aarti.length) throw new Error("Keep at least one aarti time.");
  const weekly = (r.weekly ?? []).map((w) => w as WeeklySlot).map((w) => ({ title: text(w.title, 60), dow: Number(w.dow), start: text(w.start, 5), end: text(w.end, 5), on: w.on !== false }));
  for (const w of weekly) {
    if (!w.title) throw new Error("Every weekly program needs a name.");
    if (!(w.dow >= 0 && w.dow <= 6)) throw new Error(`Pick a day for ${w.title}.`);
    if (!HM.test(w.start) || !HM.test(w.end) || w.end <= w.start) throw new Error(`Check the times for ${w.title}: the end must be after the start.`);
  }
  const series = (r.series ?? []).map((s) => s as DateSeries).map((s) => ({
    title: text(s.title, 60),
    start: text(s.start, 5),
    end: text(s.end, 5),
    dates: Array.from(new Set((Array.isArray(s.dates) ? s.dates : []).map((d) => text(d, 10)).filter((d) => YMD.test(d)))).sort(),
  }));
  for (const s of series) {
    if (!s.title) throw new Error("Every date series needs a name.");
    if (!HM.test(s.start) || !HM.test(s.end) || s.end <= s.start) throw new Error(`Check the times for ${s.title}: the end must be after the start.`);
  }
  return { aarti: aarti.sort((a, b) => a.time.localeCompare(b.time)), weekly, series };
}
