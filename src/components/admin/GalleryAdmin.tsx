"use client";

import { useState, useTransition } from "react";
import { renameGalleryAlbum, setGalleryHidden } from "@/app/admin/actions";
import { btnSmall, card } from "@/components/admin/ui";

type Album = { id: string; title: string; date: string | null; count: number; cover: string; link: string | null; saved: boolean };
const fmt = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Toronto" });

export default function GalleryAdmin({ albums, hidden }: { albums: Album[]; hidden: string[] }) {
  const [off, setOff] = useState(() => new Set(hidden));
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState<string | null>(null);
  const [names, setNames] = useState<Record<string, string>>({});
  const rename = (id: string, title: string) =>
    start(async () => {
      const r = await renameGalleryAlbum(id, title);
      setMsg(r.message);
      if (r.ok) {
        setNames((n) => ({ ...n, [id]: title }));
        setEditing(null);
      }
    });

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
                {editing === a.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      rename(a.id, String(new FormData(e.currentTarget).get("t") ?? ""));
                    }}
                    className="flex gap-2"
                  >
                    <input name="t" defaultValue={names[a.id] ?? a.title} maxLength={200} aria-label="Album title" className="min-w-0 flex-1 rounded-lg border border-ink/20 px-2 py-1 text-sm" autoFocus />
                    <button type="submit" className={btnSmall} disabled={pending}>Save</button>
                  </form>
                ) : (
                  <p className="line-clamp-2 font-semibold leading-snug text-ink">
                    {names[a.id] ?? a.title}
                    {a.saved && <span className="ml-2 rounded-full bg-leaf/20 px-2 py-0.5 align-middle text-[11px] font-bold text-ink">Saved</span>}
                  </p>
                )}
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
                {a.saved && editing !== a.id && (
                  <button type="button" onClick={() => setEditing(a.id)} className={`${btnSmall} ml-2 mt-2`}>
                    Rename
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p role="status" aria-live="polite" className="mt-4 text-sm text-ink/70">{msg}</p>
    </>
  );
}
