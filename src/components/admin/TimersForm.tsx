"use client";

import { useState, useTransition } from "react";
import { saveTimers } from "@/app/admin/actions";
import { useToast } from "@/components/ui/Toast";
import { DAYS, fmtClock, type DateSeries, type TimerSettings, type WeeklySlot } from "@/content/timers";
import { btn, btnSmall, card, hint } from "./ui";

const cell = "rounded-lg bg-ivory px-3 py-2 text-base ring-1 ring-ink/15 focus:outline-none focus:ring-2 focus:ring-ganga";

function Remove({ onClick, what }: { onClick: () => void; what: string }) {
  return (
    <button type="button" onClick={onClick} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink/50 hover:bg-terra/10 hover:text-terra-deep" aria-label={`Remove ${what}`}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
}

export default function TimersForm({ initial }: { initial: TimerSettings }) {
  const [t, setT] = useState<TimerSettings>(initial);
  const [dirty, setDirty] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  const change = (next: TimerSettings) => {
    setT(next);
    setDirty(true);
  };
  const setWeekly = (i: number, w: Partial<WeeklySlot>) => change({ ...t, weekly: t.weekly.map((x, j) => (j === i ? { ...x, ...w } : x)) });
  const setSeries = (i: number, s: Partial<DateSeries>) => change({ ...t, series: t.series.map((x, j) => (j === i ? { ...x, ...s } : x)) });

  const save = () =>
    start(async () => {
      const r = await saveTimers(t);
      toast({ title: r.ok ? "Saved" : "Not saved", body: r.message, tone: r.ok ? "success" : "error" });
      if (r.ok) setDirty(false);
    });

  return (
    <div className="grid gap-6 pb-24">
      <section className={card} aria-labelledby="t-aarti">
        <h2 id="t-aarti" className="font-display text-2xl">Daily aarti</h2>
        <p className={hint}>The flame timer counts down to the next one. The dial marks each time.</p>
        <ul className="mt-5 grid gap-2">
          {t.aarti.map((a, i) => (
            <li key={i} className="flex flex-wrap items-center gap-2">
              <input aria-label="Aarti name" value={a.label} maxLength={40} onChange={(e) => change({ ...t, aarti: t.aarti.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} className={`${cell} min-w-0 flex-1`} />
              <input aria-label={`Time for ${a.label}`} type="time" value={a.time} onChange={(e) => change({ ...t, aarti: t.aarti.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)) })} className={cell} />
              <Remove what={a.label} onClick={() => change({ ...t, aarti: t.aarti.filter((_, j) => j !== i) })} />
            </li>
          ))}
        </ul>
        <button type="button" className={`${btnSmall} mt-4`} onClick={() => change({ ...t, aarti: [...t.aarti, { label: "Aarti", time: "18:00" }] })}>
          + Add an aarti time
        </button>
      </section>

      <section className={card} aria-labelledby="t-weekly">
        <h2 id="t-weekly" className="font-display text-2xl">Weekly programs</h2>
        <p className={hint}>
          The &quot;Next&quot; timer shows these when nothing special is coming up. An event from the dashboard at the same time takes its place. Switch one off to skip it, for example during a break.
        </p>
        <ul className="mt-5 grid gap-3">
          {t.weekly.map((w, i) => (
            <li key={i} className={`grid gap-2 rounded-xl p-3 ring-1 ring-ink/10 sm:grid-cols-[minmax(0,1fr)_9rem_auto_auto_auto_auto] sm:items-center ${w.on ? "bg-white" : "bg-ink/5 opacity-70"}`}>
              <input aria-label="Program name" value={w.title} maxLength={60} onChange={(e) => setWeekly(i, { title: e.target.value })} className={`${cell} min-w-0`} />
              <select aria-label={`Day for ${w.title}`} value={w.dow} onChange={(e) => setWeekly(i, { dow: Number(e.target.value) })} className={cell}>
                {DAYS.map((d, n) => (
                  <option key={d} value={n}>
                    {d}
                  </option>
                ))}
              </select>
              <input aria-label={`Start of ${w.title}`} type="time" value={w.start} onChange={(e) => setWeekly(i, { start: e.target.value })} className={cell} />
              <input aria-label={`End of ${w.title}`} type="time" value={w.end} onChange={(e) => setWeekly(i, { end: e.target.value })} className={cell} />
              <label className="flex items-center gap-2 px-2 text-sm font-semibold">
                <input type="checkbox" checked={w.on} onChange={(e) => setWeekly(i, { on: e.target.checked })} className="h-5 w-5 accent-[var(--color-terra)]" />
                On
              </label>
              <Remove what={w.title} onClick={() => change({ ...t, weekly: t.weekly.filter((_, j) => j !== i) })} />
            </li>
          ))}
        </ul>
        <button type="button" className={`${btnSmall} mt-4`} onClick={() => change({ ...t, weekly: [...t.weekly, { title: "New program", dow: 0, start: "18:30", end: "19:30", on: true }] })}>
          + Add a weekly program
        </button>
      </section>

      <section className={card} aria-labelledby="t-series">
        <h2 id="t-series" className="font-display text-2xl">Programs on set dates</h2>
        <p className={hint}>For things on a list of dates rather than every week, like the monthly Sundarkand Path. They show in the &quot;Next&quot; timer as special events.</p>
        <div className="mt-5 grid gap-4">
          {t.series.map((s, i) => (
            <SeriesEditor key={i} s={s} onChange={(x) => setSeries(i, x)} onRemove={() => change({ ...t, series: t.series.filter((_, j) => j !== i) })} />
          ))}
        </div>
        <button type="button" className={`${btnSmall} mt-4`} onClick={() => change({ ...t, series: [...t.series, { title: "New program", start: "18:00", end: "20:00", dates: [] }] })}>
          + Add programs on set dates
        </button>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-ivory/95 px-4 py-3 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <p className="text-sm text-ink/70">{dirty ? "You have unsaved changes." : "All changes saved."}</p>
          <button type="button" disabled={pending || !dirty} onClick={save} className={`${btn} btn-gold disabled:opacity-50`}>
            {pending ? "Saving" : "Save timers"}
          </button>
        </div>
      </div>
    </div>
  );
}

function SeriesEditor({ s, onChange, onRemove }: { s: DateSeries; onChange: (x: Partial<DateSeries>) => void; onRemove: () => void }) {
  const [add, setAdd] = useState("");
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
  const fmt = (d: string) => new Date(`${d}T12:00`).toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric", year: d.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric" });
  return (
    <div className="rounded-xl bg-white p-4 ring-1 ring-ink/10">
      <div className="flex flex-wrap items-center gap-2">
        <input aria-label="Program name" value={s.title} maxLength={60} onChange={(e) => onChange({ title: e.target.value })} className={`${cell} min-w-0 flex-1 font-semibold`} />
        <input aria-label={`Start of ${s.title}`} type="time" value={s.start} onChange={(e) => onChange({ start: e.target.value })} className={cell} />
        <span className="text-ink/50">to</span>
        <input aria-label={`End of ${s.title}`} type="time" value={s.end} onChange={(e) => onChange({ end: e.target.value })} className={cell} />
        <Remove what={s.title} onClick={onRemove} />
      </div>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Dates for ${s.title}`}>
        {s.dates.map((d) => (
          <li key={d} className={`inline-flex items-center gap-1 rounded-full py-1 pl-3 pr-1 text-sm font-semibold ring-1 ${d < today ? "text-ink/40 ring-ink/10" : "bg-gold/20 ring-gold/40"}`}>
            {fmt(d)}
            <button type="button" onClick={() => onChange({ dates: s.dates.filter((x) => x !== d) })} className="grid h-6 w-6 place-items-center rounded-full hover:bg-ink/10" aria-label={`Remove ${fmt(d)}`}>
              ×
            </button>
          </li>
        ))}
        {!s.dates.length && <li className="text-sm text-ink/50">No dates yet.</li>}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input aria-label={`Add a date for ${s.title}`} type="date" value={add} onChange={(e) => setAdd(e.target.value)} className={cell} />
        <button
          type="button"
          disabled={!add}
          className={btnSmall}
          onClick={() => {
            onChange({ dates: Array.from(new Set([...s.dates, add])).sort() });
            setAdd("");
          }}
        >
          Add date
        </button>
        <span className="text-sm text-ink/50">
          {fmtClock(s.start)} to {fmtClock(s.end)} each date
        </span>
      </div>
    </div>
  );
}
