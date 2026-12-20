"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { deleteItem, move, setVisible, type Result } from "@/app/admin/actions";
import { useToast } from "@/components/ui/Toast";
import type { ItemRow } from "@/lib/content";
import { btnSmall } from "./ui";

function status(it: ItemRow, today: string) {
  if (!it.visible) return { text: "Hidden", cls: "bg-ink/10 text-ink/70" };
  if (it.hide_after && it.hide_after < today) return { text: "Ended", cls: "bg-terra/15 text-terra-deep" };
  return { text: "Live", cls: "bg-leaf/20 text-[#4f6120]" };
}

export default function ItemList({ items, today, canDelete, empty }: { items: ItemRow[]; today: string; canDelete: boolean; empty: React.ReactNode }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  const run = (fn: () => Promise<Result>) =>
    start(async () => {
      const r = await fn();
      toast({ title: r.ok ? "Done" : "Didn't work", body: r.message, tone: r.ok ? "success" : "error" });
    });

  if (!items.length) return <>{empty}</>;

  return (
    <ul className={`grid gap-3 ${pending ? "opacity-70" : ""}`} aria-busy={pending}>
      {items.map((it, i) => {
        const s = status(it, today);
        return (
          <li key={it.id} className="flex flex-col gap-4 rounded-2xl bg-white p-3 ring-1 ring-ink/10 sm:flex-row sm:items-center sm:p-4">
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-night">
                <Image src={it.image_url} alt="" fill sizes="80px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${s.cls}`}>{s.text}</span>
                  {it.tag && <span className="rounded-full bg-gold/25 px-2.5 py-0.5 text-xs font-bold text-ink/80">{it.tag}</span>}
                  {it.kind === "notice" && <span className="text-xs font-semibold text-ink/50">Notice</span>}
                </div>
                <p className="mt-1.5 truncate font-display text-xl leading-tight">{it.title}</p>
                <p className="truncate text-sm text-ink/60">
                  {it.when_text || "No date or time"}
                  {it.hide_after && ` · comes down after ${new Date(it.hide_after + "T12:00").toLocaleDateString("en-CA", { month: "short", day: "numeric" })}`}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={btnSmall} disabled={i === 0 || pending || !!it.starts_local} onClick={() => run(() => move(it.id, -1))} aria-label={`Move ${it.title} up`}>
                ↑
              </button>
              <button type="button" className={btnSmall} disabled={i === items.length - 1 || pending || !!it.starts_local} onClick={() => run(() => move(it.id, 1))} aria-label={`Move ${it.title} down`}>
                ↓
              </button>
              <button type="button" className={btnSmall} disabled={pending} onClick={() => run(() => setVisible(it.id, !it.visible))}>
                {it.visible ? "Hide" : "Show"}
              </button>
              <Link href={`/admin/items/${it.id}`} className={`${btnSmall} bg-ink text-ivory hover:!bg-terra-deep`}>
                Edit
              </Link>
              {canDelete && (
                <button
                  type="button"
                  className={`${btnSmall} text-terra-deep`}
                  disabled={pending}
                  onClick={() => confirm(`Delete “${it.title}” for good? To take it down for now, use Hide instead.`) && run(() => deleteItem(it.id))}
                >
                  Delete
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
