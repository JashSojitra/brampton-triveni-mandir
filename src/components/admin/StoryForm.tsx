"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { deleteStory, saveStory } from "@/app/admin/actions";
import { useToast } from "@/components/ui/Toast";
import type { Story, StoryPhoto } from "@/lib/stories";
import ImageField, { uploadImage } from "./ImageField";
import { btn, btnSmall, card, hint, input, label } from "./ui";

type Props = { story: Story | null; festivals: { key: string; name: string }[]; defaultFestival?: string; canDelete: boolean };

export default function StoryForm({ story, festivals, defaultFestival, canDelete }: Props) {
  const [state, action, pending] = useActionState(saveStory, null);
  const toast = useToast();
  const router = useRouter();
  const [photos, setPhotos] = useState<StoryPhoto[]>(story?.photos ?? []);
  const [uploading, setUploading] = useState({ done: 0, total: 0 });
  const [published, setPublished] = useState(story?.published ?? false);
  const [deleting, startDelete] = useTransition();
  const files = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!state) return;
    toast({ title: state.ok ? "Saved" : "Didn't work", body: state.message, tone: state.ok ? "success" : "error" });
    if (state.ok && !story && state.id) router.replace(`/admin/stories/${state.id}`);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  const addPhotos = async (list: FileList | null) => {
    if (!list?.length) return;
    const all = [...list];
    setUploading({ done: 0, total: all.length });
    let failed = 0;
    for (const f of all) {
      try {
        const up = await uploadImage(f);
        setPhotos((p) => [...p, { url: up.url, w: up.w, h: up.h }]);
      } catch {
        failed++;
      }
      setUploading((u) => ({ ...u, done: u.done + 1 }));
    }
    setUploading({ done: 0, total: 0 });
    if (files.current) files.current.value = "";
    if (failed) toast({ title: "Some photos didn't upload", body: `${failed} of ${all.length} failed. Try those again, as JPG or PNG.`, tone: "error" });
  };

  const move = (i: number, d: -1 | 1) =>
    setPhotos((p) => {
      const n = [...p];
      const j = i + d;
      if (j < 0 || j >= n.length) return p;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  return (
    <form action={action} className="grid gap-6 pb-24">
      <input type="hidden" name="id" value={story?.id ?? ""} />
      <input type="hidden" name="photos" value={JSON.stringify(photos)} />

      <section className={`${card} grid gap-5`}>
        <div>
          <label htmlFor="title" className={label}>Title</label>
          <input id="title" name="title" required maxLength={160} defaultValue={story?.title ?? ""} placeholder="Maha Shivratri 2026 at Triveni" className={input} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="festival" className={label}>Festival (optional)</label>
            <select id="festival" name="festival" defaultValue={story?.festival ?? defaultFestival ?? ""} className={input}>
              <option value="">Not tied to a festival</option>
              {festivals.map((f) => (
                <option key={f.key} value={f.key}>{f.name}</option>
              ))}
            </select>
            <p className={hint}>That festival&apos;s card on the Events page links to this story.</p>
          </div>
          <div>
            <label htmlFor="event_date" className={label}>When it happened</label>
            <input id="event_date" name="event_date" type="date" defaultValue={story?.eventDate ?? ""} className={input} />
          </div>
        </div>
        <div>
          <label htmlFor="excerpt" className={label}>Short summary</label>
          <p className={hint}>One or two sentences. Shows on the story&apos;s card and in search results.</p>
          <textarea id="excerpt" name="excerpt" maxLength={400} rows={2} defaultValue={story?.excerpt ?? ""} className={input} />
        </div>
      </section>

      <section className={card}>
        <div>
          <ImageField name="cover" title="Cover photo" initial={story?.cover ?? undefined} />
        </div>
      </section>

      <section className={card}>
        <label htmlFor="body" className={label}>The story</label>
        <p className={hint}>
          Write it like a letter to someone who missed it. Leave a blank line between paragraphs. Start a line with <code>## </code> for a heading, or <code>- </code> for a list. <code>**bold**</code> makes words bold.
        </p>
        <textarea id="body" name="body" rows={16} maxLength={40000} defaultValue={story?.body ?? ""} className={`${input} font-[inherit] leading-relaxed`} />
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={label}>Photos ({photos.length})</p>
            <p className={hint}>Add as many as you like. They show as a gallery under the story. Add a caption if it helps.</p>
          </div>
          <button type="button" onClick={() => files.current?.click()} disabled={uploading.total > 0} className={`${btnSmall} bg-ink text-ivory`}>
            {uploading.total ? `Uploading ${uploading.done + 1} of ${uploading.total}…` : "Add photos"}
          </button>
          <input ref={files} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Photos to add" onChange={(e) => addPhotos(e.target.files)} />
        </div>
        {photos.length > 0 && (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((p, i) => (
              <li key={p.url} className="overflow-hidden rounded-xl ring-1 ring-ink/10">
                <div className="relative aspect-[4/3] bg-sand">
                  <Image src={p.url} alt="" fill sizes="(min-width: 1024px) 22vw, 45vw" className="object-cover" />
                  <span className="absolute left-2 top-2 rounded-full bg-night/70 px-2 py-0.5 text-xs font-bold text-ivory">{i + 1}</span>
                </div>
                <div className="grid gap-2 p-3">
                  <input
                    aria-label={`Caption for photo ${i + 1}`}
                    value={p.caption ?? ""}
                    maxLength={200}
                    placeholder="Caption (optional)"
                    onChange={(e) => setPhotos((all) => all.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))}
                    className={`${input} !mt-0 !py-2 text-sm`}
                  />
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className={btnSmall} aria-label={`Move photo ${i + 1} earlier`}>←</button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === photos.length - 1} className={btnSmall} aria-label={`Move photo ${i + 1} later`}>→</button>
                    <button type="button" onClick={() => setPhotos((all) => all.filter((_, j) => j !== i))} className={`${btnSmall} ml-auto text-terra-deep`}>Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-3 rounded-2xl bg-ivory/95 px-4 py-3 shadow-[0_-10px_30px_-20px_rgba(12,36,51,.5)] ring-1 ring-ink/10">
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" name="published" checked={published} onChange={(e) => setPublished(e.target.checked)} className="h-5 w-5 accent-[var(--color-terra)]" />
          Published on the site
        </label>
        <button disabled={pending || uploading.total > 0} className={`${btn} btn-gold ml-auto`}>
          {pending ? "Saving…" : published ? "Save and publish" : "Save draft"}
        </button>
        {story?.published && (
          <a href={`/stories/${story.slug}`} target="_blank" rel="noreferrer" className={`${btn} text-ink/70 hover:text-ink`}>
            View on site
          </a>
        )}
        {story && canDelete && (
          <button
            type="button"
            disabled={deleting}
            onClick={() =>
              confirm(`Delete “${story.title}”? This can't be undone.`) &&
              startDelete(async () => {
                const r = await deleteStory(story.id);
                toast({ title: r.ok ? "Deleted" : "Didn't work", body: r.message, tone: r.ok ? "success" : "error" });
                if (r.ok) router.replace("/admin/stories");
              })
            }
            className={`${btn} text-terra-deep`}
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
