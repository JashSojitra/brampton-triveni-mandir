import { Suspense } from "react";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import TimersForm from "@/components/admin/TimersForm";
import { q } from "@/lib/db";
import { cleanTimers, defaultTimers } from "@/content/timers";
import Link from "next/link";
import { card, h1, hint } from "@/components/admin/ui";

export const metadata = { title: "Timers" };

export default function Page() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Gate min="admin">
        {async () => {
          const [row] = await q<{ value: string }>(`SELECT value FROM app_meta WHERE key = 'timers'`);
          const initial = row ? cleanTimers(JSON.parse(row.value)) : defaultTimers;
          const dated = await q<{ id: string; title: string; kind: string; starts: string | null; ends: string | null; visible: boolean }>(
            `SELECT id, title, kind, visible,
               to_char(starts_at AT TIME ZONE 'America/Toronto', 'Dy, Mon FMDD · FMHH12:MI am') AS starts,
               to_char(ends_at AT TIME ZONE 'America/Toronto', 'FMHH12:MI am') AS ends
             FROM whats_on
             WHERE kind <> 'class' AND (starts_at IS NULL OR ends_at >= now()) AND (hide_after IS NULL OR hide_after >= (now() AT TIME ZONE 'America/Toronto')::date)
             ORDER BY (starts_at IS NULL), starts_at`,
          );
          const withDate = dated.filter((d) => d.starts);
          const noDate = dated.filter((d) => !d.starts && d.kind === "event");
          return (
            <>
              <h1 className={h1}>Timers</h1>
              <p className="mb-8 mt-2 max-w-2xl text-ink/70">
                Times for the aarti timer and the &quot;Next at the mandir&quot; timer on the home and Visit pages. One-off events get their times on the Events page.
              </p>
              <section className={`${card} mb-8`}>
                <h2 className="font-display text-2xl text-ink">From events and flyers</h2>
                <p className={hint}>
                  These come straight from the Events page, so there&apos;s nothing to copy here. When you add an event, its date and time are read from its When line. On their day they take over the &quot;Next at the mandir&quot; timer, ahead of the weekly programs.
                </p>
                {withDate.length ? (
                  <ul className="mt-4 divide-y divide-ink/10">
                    {withDate.map((d) => (
                      <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                        <span>
                          <span className="font-semibold text-ink">{d.title}</span>
                          {!d.visible && <span className="ml-2 rounded-full bg-ink/10 px-2 py-0.5 text-xs">Hidden</span>}
                          <span className="block text-sm text-ink/65">{d.starts?.replace(/\b(AM|PM)\b/g, (m) => m.toLowerCase())}{d.ends ? ` to ${d.ends.toLowerCase()}` : ""}</span>
                        </span>
                        <Link href={`/admin/items/${d.id}`} className="text-sm font-semibold text-ganga-deep underline">Edit</Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-ink/70">No dated events coming up.</p>
                )}
                {noDate.length > 0 && (
                  <div className="mt-4 rounded-xl bg-gold/15 p-3 text-sm text-ink/80">
                    <p className="font-semibold">Not on the timer yet, because they have no date and time:</p>
                    <ul className="mt-1 list-disc pl-5">
                      {noDate.map((d) => (
                        <li key={d.id}>
                          {d.title} <Link href={`/admin/items/${d.id}`} className="font-semibold text-ganga-deep underline">Add a date</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
              <TimersForm initial={initial} />
            </>
          );
        }}
      </Gate>
    </Suspense>
  );
}
