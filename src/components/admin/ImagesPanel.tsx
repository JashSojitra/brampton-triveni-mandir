"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { resetSiteImage, setSiteImage } from "@/app/admin/actions";
import { useToast } from "@/components/ui/Toast";
import type { ImageGroup, ImageSlot } from "@/content/images";
import { uploadImage } from "./ImageField";
import { btnSmall, input } from "./ui";

export default function ImagesPanel({ groups, initial }: { groups: ImageGroup[]; initial: Record<string, string> }) {
  const [map, setMap] = useState(initial);
  const [query, setQuery] = useState("");
  const [onlyChanged, setOnlyChanged] = useState(false);
  const changed = Object.keys(map).length;

  const shown = useMemo(() => {
    const t = query.trim().toLowerCase();
    return groups
      .map((g) => ({
        ...g,
        slots: g.slots.filter(
          (s) => (!onlyChanged || map[s.src]) && (!t || `${g.title} ${s.label} ${s.where.join(" ")}`.toLowerCase().includes(t)),
        ),
      }))
      .filter((g) => g.slots.length);
  }, [groups, query, onlyChanged, map]);

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-1 mb-6 flex flex-wrap items-center gap-3 bg-ivory/95 px-1 py-3 backdrop-blur">
        <label htmlFor="img-search" className="sr-only">Find an image</label>
        <input id="img-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find by page or name, e.g. halls, logo, satsang" className={`${input} !mt-0 max-w-sm`} />
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={onlyChanged} onChange={(e) => setOnlyChanged(e.target.checked)} className="h-4 w-4 accent-[var(--color-terra)]" />
          Only replaced ({changed})
        </label>
      </div>
      {shown.length === 0 && <p className="text-ink/70">No images match that.</p>}
      {shown.map((g) => (
        <section key={g.id} className="mb-10">
          <h2 className="mb-3 font-display text-2xl text-ink">{g.title}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {g.slots.map((s) => (
              <Slot key={s.src} slot={s} current={map[s.src]} onChange={(url) => setMap((m) => {
                const next = { ...m };
                if (url) next[s.src] = url;
                else delete next[s.src];
                return next;
              })} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Slot({ slot, current, onChange }: { slot: ImageSlot; current?: string; onChange: (url: string | null) => void }) {
  const [busy, setBusy] = useState<"" | "upload" | "reset">("");
  const [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const src = current ?? slot.src;

  const replace = async (file?: File | null) => {
    if (!file) return;
    setBusy("upload");
    try {
      const up = await uploadImage(file);
      const r = await setSiteImage(slot.src, up.url);
      if (r.ok) onChange(up.url);
      toast({ title: r.ok ? "Replaced" : "Didn't work", body: r.ok ? `${slot.label}: the site shows the new image now.` : r.message, tone: r.ok ? "success" : "error" });
    } catch (e) {
      const msg = e instanceof Error ? (e.name === "AbortError" ? "The upload took too long. Check the connection and try again." : e.message) : "Upload failed.";
      toast({ title: "Didn't work", body: msg, tone: "error" });
    } finally {
      setBusy("");
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const restore = async () => {
    setBusy("reset");
    const r = await resetSiteImage(slot.src);
    if (r.ok) onChange(null);
    toast({ title: r.ok ? "Original back" : "Didn't work", body: r.ok ? `${slot.label} is back to the original.` : r.message, tone: r.ok ? "success" : "error" });
    setBusy("");
  };

  return (
    <li
      onDragOver={(e) => (e.preventDefault(), setOver(true))}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        replace(e.dataTransfer.files[0]);
      }}
      className={`flex flex-col overflow-hidden rounded-2xl bg-white ring-1 transition-shadow ${over ? "ring-2 ring-ganga" : "ring-ink/10"}`}
    >
      <div className={`relative aspect-[4/3] ${slot.src.endsWith(".png") || slot.note?.includes("see-through") ? "bg-[conic-gradient(#e9e2cf_25%,#f8f4ea_0_50%,#e9e2cf_0_75%,#f8f4ea_0)] bg-[length:20px_20px]" : "bg-night"}`}>
        <Image src={src} alt={slot.label} fill sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw" className={busy ? "object-contain opacity-40" : "object-contain"} />
        {current && <span className="absolute left-3 top-3 rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-ink">Replaced</span>}
        {busy && <span className="absolute inset-0 grid place-items-center font-semibold text-ivory">{busy === "upload" ? "Uploading…" : "Putting it back…"}</span>}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="font-semibold text-ink">{slot.label}</p>
        <p className="text-sm text-ink/65">Shows on: {slot.where.join(", ")}</p>
        {slot.note && <p className="text-sm text-ink/65">{slot.note}</p>}
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          <button type="button" disabled={!!busy} onClick={() => fileRef.current?.click()} className={`${btnSmall} bg-ink text-ivory hover:bg-ink/85`}>
            Replace
          </button>
          {current && (
            <button type="button" disabled={!!busy} onClick={restore} className={btnSmall}>
              Put back the original
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label={`New image for ${slot.label}`} onChange={(e) => replace(e.target.files?.[0])} />
        </div>
      </div>
    </li>
  );
}
