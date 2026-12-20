import { Suspense } from "react";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import { listAudit } from "@/lib/admin-data";
import { card, h1 } from "@/components/admin/ui";

export const metadata = { title: "Activity" };

const fmt = (d: string) => new Date(d).toLocaleString("en-CA", { timeZone: "America/Toronto", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export default function Page() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Gate min="editor">
        {async () => {
          const rows = await listAudit();
          return (
            <>
              <h1 className={h1}>Activity</h1>
              <p className="mb-8 mt-2 text-ink/70">Who changed what, newest first.</p>
              <ol className={`${card} divide-y divide-ink/10 !p-0`}>
                {rows.length === 0 && <li className="p-5 text-ink/60">Nothing yet.</li>}
                {rows.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-5 py-3.5">
                    <span className="font-semibold">{r.actor_name || "Someone"}</span>
                    <span className="text-ink/75">
                      {r.action}
                      {r.target && <> · <span className="text-ink">{r.target}</span></>}
                    </span>
                    <time className="ml-auto text-sm text-ink/50" dateTime={r.at}>{fmt(r.at)}</time>
                  </li>
                ))}
              </ol>
            </>
          );
        }}
      </Gate>
    </Suspense>
  );
}
