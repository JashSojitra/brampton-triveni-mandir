import { Suspense } from "react";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import TvForm from "@/components/admin/TvForm";
import { q } from "@/lib/db";
import { cleanTv, defaultTv } from "@/content/tv";
import { h1 } from "@/components/admin/ui";

export const metadata = { title: "Mandir TVs" };

export default function Page() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Gate min="editor">
        {async () => {
          const [row] = await q<{ value: string }>(`SELECT value FROM app_meta WHERE key = 'tv'`);
          const initial = row ? cleanTv(JSON.parse(row.value)) : defaultTv;
          return (
            <>
              <h1 className={h1}>Mandir TVs</h1>
              <p className="mb-8 mt-2 max-w-2xl text-ink/70">
                The slideshow on the TVs inside the mandir, at{" "}
                <a href="/tv" target="_blank" rel="noreferrer" className="font-semibold underline">bramptontrivenimandir.com/tv</a>. Add 16:9 flyers here (1920 × 1080 works best).
                The TVs check for changes every five minutes, so there&apos;s no pendrive to update.
              </p>
              <TvForm initial={initial} />
            </>
          );
        }}
      </Gate>
    </Suspense>
  );
}
