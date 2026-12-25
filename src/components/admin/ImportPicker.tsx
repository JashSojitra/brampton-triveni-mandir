"use client";

import { useEffect, useMemo, useState } from "react";
import { loadInstagramPage, saveInstagramAlbum } from "@/app/admin/actions";
import { btn, btnSmall, card } from "@/components/admin/ui";

type Post = { id: string; title: string; caption: string; date: string | null; link: string | null; count: number; kind: "album" | "photo" | "video"; saved: boolean };
const fmt = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Toronto" });

export default function ImportPicker() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [next, setNext] = useState<string | null | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [albumsOnly, setAlbumsOnly] = useState(true);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState<{ done: number; total: number; current: string } | null>(null);
  const [log, setLog] = useState<string[]>([]);

  const load = async () => {
    setLoading(true);
    setError("");
    const r = await loadInstagramPage(next ?? undefined);
    if (!r.ok) setError(r.message);
    setPosts((p) => [...p, ...r.posts.filter((x) => !p.some((y) => y.id === x.id))]);
    setNext(r.next);
    setLoading(false);
  };
  useEffect(() => {
    void load();
    // first page only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shown = albumsOnly ? posts.filter((p) => p.kind === "album") : posts;
  const byYear = useMemo(() => {
    const m = new Map<string, Post[]>();
    for (const p of shown) {
      const y = p.date?.slice(0, 4) ?? "Undated";
      m.set(y, [...(m.get(y) ?? []), p]);
    }
    return [...m.entries()];
  }, [shown]);

  const toggle = (id: string) =>
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const save = async () => {
    const ids = [...picked];
    setLog([]);
    for (let i = 0; i < ids.length; i++) {
      const post = posts.find((p) => p.id === ids[i]);
      setSaving({ done: i, total: ids.length, current: post?.title ?? "" });
      const r = await saveInstagramAlbum(ids[i]);
      setLog((l) => [...l, r.ok ? r.message : `Couldn't save "${post?.title}": ${r.message}`]);
      if (r.ok) {
        setPosts((ps) => ps.map((p) => (p.id === ids[i] ? { ...p, saved: true } : p)));
        setPicked((s) => {
          const n = new Set(s);
          n.delete(ids[i]);
          return n;
        });
      }
    }
    setSaving(null);
  };

  return (
    <>
      <label className="mb-6 flex items-center gap-2 text-sm font-semibold text-ink">
        <input type="checkbox" checked={albumsOnly} onChange={(e) => setAlbumsOnly(e.target.checked)} className="h-4 w-4 accent-[var(--color-gold)]" />
        Only show posts with several photos
      </label>

      {error && <p role="alert" className={`${card} mb-6 text-terra-deep`}>{error}</p>}

      {byYear.map(([year, list]) => (
        <section key={year} className="mb-10" aria-labelledby={`y-${year}`}>
          <h2 id={`y-${year}`} className="mb-3 font-display text-2xl text-ink">{year}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {list.map((p) => {
              const on = picked.has(p.id);
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    disabled={p.saved || Boolean(saving)}
                    onClick={() => toggle(p.id)}
                    aria-pressed={on}
                    className={`group block w-full overflow-hidden rounded-2xl bg-white text-left ring-2 transition ${on ? "ring-gold" : "ring-transparent hover:ring-ink/20"} ${p.saved ? "opacity-60" : ""}`}
                  >
                    <span className="relative block aspect-square bg-sand">
                      <img src={`/ig/${p.id}?w=480`} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                      <span className="absolute left-2 top-2 rounded-full bg-night/75 px-2 py-0.5 text-xs font-semibold text-ivory">
                        {p.kind === "album" ? `${p.count} photos` : p.kind === "video" ? "Video" : "1 photo"}
                      </span>
                      {p.saved && <span className="absolute right-2 top-2 rounded-full bg-leaf px-2 py-0.5 text-xs font-bold text-white">Saved</span>}
                      {on && <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-gold font-bold text-ink" aria-hidden>✓</span>}
                    </span>
                    <span className="block p-2.5">
                      <span className="line-clamp-2 text-sm font-semibold leading-snug text-ink">{p.title}</span>
                      <span className="mt-0.5 block text-xs text-ink/55">{p.date ? fmt.format(new Date(p.date)) : ""}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <div className="mt-4 flex justify-center">
        {next !== null && (
          <button type="button" className={btnSmall} disabled={loading} onClick={() => void load()}>
            {loading ? "Loading…" : posts.length ? "Load older posts" : "Loading…"}
          </button>
        )}
        {next === null && posts.length > 0 && <p className="text-sm text-ink/60">That&apos;s every post on the account.</p>}
      </div>

      {(picked.size > 0 || saving || log.length > 0) && (
        <div className="sticky bottom-4 z-20 mt-8">
          <div className={`${card} flex flex-wrap items-center gap-4 !py-4`}>
            {saving ? (
              <p className="flex-1 text-sm font-semibold text-ink" role="status" aria-live="polite">
                Saving {saving.done + 1} of {saving.total}: {saving.current}… keep this page open.
              </p>
            ) : (
              <p className="flex-1 text-sm text-ink/75" role="status" aria-live="polite">
                {picked.size > 0 ? `${picked.size} selected` : log[log.length - 1]}
              </p>
            )}
            {picked.size > 0 && !saving && (
              <>
                <button type="button" className={btnSmall} onClick={() => setPicked(new Set())}>Clear</button>
                <button type="button" className={`${btn} btn-gold`} onClick={() => void save()}>
                  Save {picked.size} to the website
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
