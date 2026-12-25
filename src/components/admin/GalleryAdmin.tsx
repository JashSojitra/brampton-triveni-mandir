"use client";

import { useState, useTransition } from "react";
import { setGalleryHidden } from "@/app/admin/actions";
import { btnSmall, card } from "@/components/admin/ui";

type Album = { id: string; title: string; date: string | null; count: number; cover: string; link: string | null };
const fmt = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Toronto" });

export default function GalleryAdmin({ albums, hidden }: { albums: Album[]; hidden: string[] }) {
  const [off, setOff] = useState(() => new Set(hidden));
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();

  const toggle = (id: string) => {
    const hide = !off.has(id);
    setOff((s) => {
      const n = new Set(s);
      if (hide) n.add(id);
      else n.delete(id);
      return n;
    });
    start(async () => {
      const r = await setGalleryHidden(id, hide);
      setMsg(r.message);
      if (!r.ok) setOff((s) => {
        const n = new Set(s);
        if (hide) n.delete(id);
        else n.add(id);
        return n;
      });
    });
  };

  if (!albums.length) return <p className={card}>No albums yet.</p>;
  const shown = albums.filter((a) => !off.has(a.id)).length;

  return (
    <>
      <p className="mb-4 text-sm text-ink/65">
        {shown} showing, {albums.length - shown} hidden
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {albums.map((a) => {
          const isOff = off.has(a.id);
          return (
            <li key={a.id} className={`${card} flex gap-4 !p-3 ${isOff ? "opacity-55" : ""}`}>
              {a.cover && <img src={a.cover} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />}
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 font-semibold leading-snug text-ink">{a.title}</p>
                <p className="mt-0.5 text-xs text-ink/60">
                  {a.date ? fmt.format(new Date(a.date)) : "No date"} · {a.count} photos
                  {a.link?.startsWith("http") && (
                    <>
                      {" · "}
                      <a href={a.link} target="_blank" rel="noreferrer" className="underline">open</a>
                    </>
                  )}
                </p>
                <button type="button" disabled={pending} onClick={() => toggle(a.id)} className={`${btnSmall} mt-2`} aria-pressed={isOff}>
                  {isOff ? "Show on gallery" : "Hide"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <p role="status" aria-live="polite" className="mt-4 text-sm text-ink/70">{msg}</p>
    </>
  );
}
