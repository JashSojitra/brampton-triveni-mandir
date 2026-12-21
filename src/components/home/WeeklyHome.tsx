"use client";

import Link from "next/link";
import SectionHead from "../ui/SectionHead";
import KathaCards from "./KathaCards";
import { useTimers } from "@/components/TimerSettings";
import { DAYS, fmtClock, fmtRange } from "@/content/timers";
import { wrapCls } from "@/lib/ui";

/** Home page: the regular weekly programs and their times, right after the flyers and classes. */
export default function WeeklyHome() {
  const { weekly, aarti } = useTimers();
  const rows = [
    ...weekly.filter((w) => w.on).sort((a, b) => a.dow - b.dow || a.start.localeCompare(b.start)).map((w) => ({ day: DAYS[w.dow], title: w.title, time: fmtRange(w.start, w.end) })),
    { day: "Every full moon", title: "Purnima program", time: "6:30 to 7:45 pm" },
    { day: "Every day", title: "Aarti", time: aarti.map((a) => fmtClock(a.time)).join(", ") },
  ];

  return (
    <section aria-labelledby="every-week" className="bg-ivory py-24 md:py-32">
      <div className={wrapCls}>
        <SectionHead
          id="every-week"
          deva="साप्ताहिक कार्यक्रम"
          title="Every week at the mandir"
          lede="Three weekly programs, each with its own katha read a little further every week. Hover or tap a card for more."
        />
        <KathaCards className="mt-12" />

        <div className="mt-16 grid gap-8 md:grid-cols-12">
          <h3 className="font-display t-2 md:col-span-4">The weekly timetable</h3>
          <div className="md:col-span-8">
            <ul className="border-t border-ink/15">
              {rows.map((r) => (
                <li key={`${r.day}-${r.title}`} className="grid grid-cols-[7.5rem_1fr] items-baseline gap-x-4 gap-y-1 border-b border-ink/15 py-4 sm:grid-cols-[9rem_1fr_auto]">
                  <span className="text-base font-semibold text-terra-deep">{r.day}</span>
                  <span className="font-display text-xl">{r.title}</span>
                  <span className="col-start-2 text-base text-ink/75 sm:col-start-3 sm:text-right">{r.time}</span>
                </li>
              ))}
            </ul>
            <Link href="/events#weekly" className="link-underline mt-6 inline-block font-semibold text-terra-deep">
              More about the weekly programs
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
