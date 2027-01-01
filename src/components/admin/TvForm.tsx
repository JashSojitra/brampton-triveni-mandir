"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { saveTv } from "@/app/admin/actions";
import { useToast } from "@/components/ui/Toast";
import { uploadImage } from "./ImageField";
import { flyerLive, TV_BUILTINS, type TvConfig, type TvFlyer } from "@/content/tv";
import { btn, btnSmall, card, hint, label } from "./ui";

const cell = "rounded-lg bg-ivory px-3 py-2 text-base ring-1 ring-ink/15 focus:outline-none focus:ring-2 focus:ring-ganga";
const newId = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });

export default function TvForm({ initial }: { initial: TvConfig }) {
  const [t, setT] = useState<TvConfig>(initial);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const change = (next: TvConfig) => {
    setT(next);
    setDirty(true);
  };
  const setFlyer = (i: number, f: Partial<TvFlyer>) => change({ ...t, flyers: t.flyers.map((x, j) => (j === i ? { ...x, ...f } : x)) });
  const moveFlyer = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= t.flyers.length) return;
    const list = [...t.flyers];
    [list[i], list[j]] = [list[j], list[i]];
    change({ ...t, flyers: list });
  };

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const added: TvFlyer[] = [];
    let warned = false;
    for (const file of Array.from(files)) {
      try {
        const up = await uploadImage(file);
        if (!warned && Math.abs(up.w / up.h - 16 / 9) > 0.05) {
          warned = true;
          toast({ title: "Not 16:9", body: `${file.name} isn't 16:9, so it will show with bars around it. 1920 × 1080 fills the TV.`, tone: "error" });
        }
        added.push({ id: newId(), image: up.url, w: up.w, h: up.h, title: file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " "), from: "", until: "", on: true });
      } catch (e) {
        toast({ title: "Upload failed", body: e instanceof Error ? e.message : String(e), tone: "error" });
      }
    }
    setBusy(false);
    if (added.length) change({ ...t, flyers: [...added, ...t.flyers] });
    if (fileRef.current) fileRef.current.value = "";
  };

  const save = () =>
    start(async () => {
      const r = await saveTv(t);
      toast({ title: r.ok ? "Saved" : "Not saved", body: r.message, tone: r.ok ? "success" : "error" });
      if (r.ok) setDirty(false);
    });

  const d = today();
  return (
    <div className="grid gap-6 pb-24">
      <section className={card} aria-labelledby="tv-flyers">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="tv-flyers" className="font-display text-2xl">Flyers</h2>
            <p className={hint}>Each one fills the screen. Set the last day and it comes down on its own. You can pick several images at once.</p>
          </div>
          <label className={`${btn} btn-gold cursor-pointer ${busy ? "opacity-60" : ""}`}>
            {busy ? "Uploading" : "+ Add flyers"}
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" disabled={busy} onChange={(e) => add(e.target.files)} />
          </label>
        </div>
        {t.flyers.length ? (
          <ul className="mt-5 grid gap-3">
            {t.flyers.map((f, i) => {
              const live = flyerLive(f, d);
              const ended = !!f.until && f.until < d;
              return (
                <li key={f.id} className={`grid gap-4 rounded-xl p-3 ring-1 ring-ink/10 sm:grid-cols-[13rem_minmax(0,1fr)] ${live ? "bg-ivory" : "bg-ink/5"}`}>
                  <div className="relative aspect-video overflow-hidden rounded-lg bg-night">
                    <Image src={f.image} alt="" fill sizes="208px" className={`object-contain ${live ? "" : "opacity-50"}`} />
                    <span className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-xs font-bold ${live ? "bg-leaf text-ivory" : "bg-ivory text-ink"}`}>
                      {live ? "On the TVs" : ended ? "Ended" : !f.on ? "Hidden" : "Scheduled"}
                    </span>
                  </div>
                  <div className="grid gap-3">
                    <input aria-label="Name (only for you)" value={f.title} maxLength={120} onChange={(e) => setFlyer(i, { title: e.target.value })} className={cell} placeholder="Name, e.g. Bhajan Jam Jan 9" />
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <label className="flex items-center gap-2">Show from <input type="date" value={f.from} onChange={(e) => setFlyer(i, { from: e.target.value })} className={cell} /></label>
                      <label className="flex items-center gap-2">Last day <input type="date" value={f.until} onChange={(e) => setFlyer(i, { until: e.target.value })} className={cell} /></label>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="mr-2 flex items-center gap-2 text-sm font-semibold">
                        <input type="checkbox" checked={f.on} onChange={(e) => setFlyer(i, { on: e.target.checked })} className="h-5 w-5 accent-[var(--color-terra)]" /> Show
                      </label>
                      <button type="button" className={btnSmall} disabled={i === 0} onClick={() => moveFlyer(i, -1)} aria-label="Move up">↑</button>
                      <button type="button" className={btnSmall} disabled={i === t.flyers.length - 1} onClick={() => moveFlyer(i, 1)} aria-label="Move down">↓</button>
                      <button type="button" className={`${btnSmall} text-terra-deep`} onClick={() => change({ ...t, flyers: t.flyers.filter((_, j) => j !== i) })}>Remove</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-5 rounded-xl bg-ivory p-5 text-ink/60">No flyers yet. Add your 16:9 flyers and they&apos;ll play between the built-in slides.</p>
        )}
      </section>

      <section className={card} aria-labelledby="tv-built">
        <h2 id="tv-built" className="font-display text-2xl">Built-in slides</h2>
        <p className={hint}>These fill themselves from the rest of the dashboard: events, classes and timers. Untick any you don&apos;t want.</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {TV_BUILTINS.map((b) => {
            const on = !t.off.includes(b.id);
            return (
              <li key={b.id}>
                <label className="flex items-start gap-3 rounded-xl bg-ivory p-3 ring-1 ring-ink/10">
                  <input type="checkbox" checked={on} onChange={(e) => change({ ...t, off: e.target.checked ? t.off.filter((x) => x !== b.id) : [...t.off, b.id] })} className="mt-1 h-5 w-5 accent-[var(--color-terra)]" />
                  <span>
                    <span className="block font-semibold">{b.name}</span>
                    <span className="text-sm text-ink/60">{b.note}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={`${card} grid gap-5 sm:grid-cols-2`}>
        <div>
          <label htmlFor="tv-sec" className={label}>Seconds per slide</label>
          <p className={hint}>Flyers get three seconds more.</p>
          <input id="tv-sec" type="number" min={5} max={60} value={t.seconds} onChange={(e) => change({ ...t, seconds: Number(e.target.value) })} className={`${cell} mt-2 w-28`} />
        </div>
        <div>
          <label htmlFor="tv-mix" className={label}>How flyers play</label>
          <p className={hint}>Mixing them in means each flyer comes round more than once per loop.</p>
          <select id="tv-mix" value={t.mix} onChange={(e) => change({ ...t, mix: Number(e.target.value) })} className={`${cell} mt-2`}>
            <option value={0}>All together, after the welcome</option>
            <option value={1}>One after every built-in slide</option>
            <option value={2}>One after every two built-in slides</option>
            <option value={3}>One after every three built-in slides</option>
          </select>
        </div>
      </section>

      <div className="sticky bottom-4 flex flex-wrap items-center gap-3 rounded-2xl bg-white/90 p-3 ring-1 ring-ink/10 backdrop-blur">
        <button type="button" onClick={save} disabled={pending || !dirty} className={`${btn} btn-gold disabled:opacity-50`}>{pending ? "Saving" : dirty ? "Save changes" : "Saved"}</button>
        <a href="/tv" target="_blank" rel="noreferrer" className={`${btn} text-ink/70 hover:text-ink`}>Open the TV page</a>
      </div>
    </div>
  );
}
