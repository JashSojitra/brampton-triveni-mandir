import { Suspense } from "react";
import Link from "next/link";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import PopupForm from "@/components/admin/PopupForm";
import { listPopups } from "@/lib/admin-data";
import { torontoToday } from "@/lib/content";
import { h1 } from "@/components/admin/ui";

export const metadata = { title: "Popup" };

async function Body({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  return (
    <Gate min="admin">
      {async () => {
        const all = await listPopups();
        const today = torontoToday();
        const current = id === "new" ? null : (all.find((p) => p.id === id) ?? all[0] ?? null);
        return (
          <>
            <h1 className={h1}>Popup</h1>
            <p className="mt-2 max-w-2xl text-ink/70">
              One popup at a time: an event with a Register button, or an announcement everyone should see. Visitors see it once per visit, a few seconds after they arrive. After they close it, it stays away until their next visit.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {all.map((p) => {
                const ended = p.ends_on && p.ends_on < today;
                return (
                  <Link
                    key={p.id}
                    href={`/admin/popup?id=${p.id}`}
                    className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 ${current?.id === p.id ? "bg-ink text-ivory ring-ink" : "bg-white ring-ink/15 hover:ring-ink"}`}
                  >
                    {p.kind === "announcement" && <span className="mr-1 opacity-70">Announcement:</span>}
                    {p.title}
                    <span className="ml-2 opacity-70">{p.active && !ended ? "· on" : ended ? "· ended" : "· off"}</span>
                  </Link>
                );
              })}
              <Link href="/admin/popup?id=new" className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 ${id === "new" ? "bg-ink text-ivory ring-ink" : "bg-gold ring-gold"}`}>
                + New popup
              </Link>
            </div>
            <div className="mt-8">
              <PopupForm key={current?.id ?? "new"} popup={current} />
            </div>
          </>
        );
      }}
    </Gate>
  );
}

export default function Page(props: { searchParams: Promise<{ id?: string }> }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Body {...props} />
    </Suspense>
  );
}
