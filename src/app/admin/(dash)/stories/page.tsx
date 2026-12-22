import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import { listAllStories } from "@/lib/stories";
import { festivals } from "@/content/site";
import { btn, h1 } from "@/components/admin/ui";

export const metadata = { title: "Stories" };

const fmt = (d: string | null) =>
  d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-CA", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" }) : "No date";

export default function Page() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Gate min="editor">
        {async () => {
          const stories = await listAllStories();
          return (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className={h1}>Stories</h1>
                  <p className="mt-2 max-w-2xl text-ink/70">
                    Articles with photos, like last year&apos;s Maha Shivratri. They appear on the Stories page, and a story tied to a festival is linked from that festival&apos;s card.
                  </p>
                </div>
                <Link href="/admin/stories/new" className={`${btn} btn-gold`}>New story</Link>
              </div>
              {stories.length === 0 ? (
                <div className="mt-10 rounded-2xl bg-white p-8 text-center ring-1 ring-ink/10">
                  <p className="font-display text-2xl">No stories yet</p>
                  <p className="mt-2 text-ink/70">Write up a past celebration with a few photos. It takes about ten minutes.</p>
                  <Link href="/admin/stories/new" className={`${btn} btn-gold mt-5`}>Write the first story</Link>
                </div>
              ) : (
                <ul className="mt-8 grid gap-3">
                  {stories.map((s) => (
                    <li key={s.id}>
                      <Link href={`/admin/stories/${s.id}`} className="flex items-center gap-4 rounded-2xl bg-white p-3 ring-1 ring-ink/10 transition-shadow hover:ring-ink/30">
                        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-sand">
                          {s.cover && <Image src={s.cover.url} alt="" fill sizes="96px" className="object-cover" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-ink">{s.title}</p>
                          <p className="text-sm text-ink/60">
                            {fmt(s.eventDate)}
                            {s.festival ? ` · ${festivals.find((f) => f.key === s.festival)?.name ?? s.festival}` : ""} · {s.photos.length} photo{s.photos.length === 1 ? "" : "s"}
                          </p>
                        </div>
                        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${s.published ? "bg-leaf/25 text-ink" : "bg-ink/10 text-ink/70"}`}>
                          {s.published ? "Published" : "Draft"}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </>
          );
        }}
      </Gate>
    </Suspense>
  );
}
