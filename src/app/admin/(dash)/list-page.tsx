import Link from "next/link";
import ItemList from "@/components/admin/ItemList";
import { listItems } from "@/lib/admin-data";
import { torontoToday, type Kind } from "@/lib/content";
import { atLeast, type Me } from "@/lib/staff";
import { h1 } from "@/components/admin/ui";

/** Shared body of the Events and Classes pages. */
export default async function ListBody({ me, kinds, title, intro }: { me: Me; kinds: { kind: Kind; heading: string; add: string }[]; title: string; intro: string }) {
  const lists = await Promise.all(kinds.map((k) => listItems(k.kind)));
  const today = torontoToday();
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={h1}>{title}</h1>
          <p className="mt-2 max-w-2xl text-ink/70">{intro}</p>
        </div>
      </div>
      {kinds.map((k, i) => (
        <section key={k.kind} className="mt-10" aria-labelledby={`h-${k.kind}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id={`h-${k.kind}`} className="font-display text-2xl">
              {k.heading} <span className="text-ink/40">{lists[i].length}</span>
            </h2>
            <Link href={`/admin/items/new?kind=${k.kind}`} className="btn btn-gold !py-2 !text-sm">
              + {k.add}
            </Link>
          </div>
          <ItemList
            items={lists[i]}
            today={today}
            canDelete={atLeast(me.role, "admin")}
            empty={<p className="rounded-2xl bg-white/60 p-6 text-ink/60 ring-1 ring-ink/10">Nothing here yet. Add the first one.</p>}
          />
        </section>
      ))}
    </>
  );
}
