import { Suspense } from "react";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import TimersForm from "@/components/admin/TimersForm";
import { q } from "@/lib/db";
import { cleanTimers, defaultTimers } from "@/content/timers";
import { h1 } from "@/components/admin/ui";

export const metadata = { title: "Timers" };

export default function Page() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Gate min="admin">
        {async () => {
          const [row] = await q<{ value: string }>(`SELECT value FROM app_meta WHERE key = 'timers'`);
          const initial = row ? cleanTimers(JSON.parse(row.value)) : defaultTimers;
          return (
            <>
              <h1 className={h1}>Timers</h1>
              <p className="mb-8 mt-2 max-w-2xl text-ink/70">
                Times for the aarti timer and the &quot;Next at the mandir&quot; timer on the home and Visit pages. One-off events get their times on the Events page.
              </p>
              <TimersForm initial={initial} />
            </>
          );
        }}
      </Gate>
    </Suspense>
  );
}
