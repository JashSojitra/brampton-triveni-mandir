"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { deletePopup, savePopup, type Result } from "@/app/admin/actions";
import { useToast } from "@/components/ui/Toast";
import type { PopupRow } from "@/lib/content";
import ImageField from "./ImageField";
import { BUTTONS, presetFor } from "./presets";
import { btn, card, hint, input, label } from "./ui";

export default function PopupForm({ popup }: { popup: PopupRow | null }) {
  const [state, action, pending] = useActionState<Result | null, FormData>(savePopup, null);
  const [deleting, startDelete] = useTransition();
  const toast = useToast();
  const router = useRouter();
  const [title, setTitle] = useState(popup?.title ?? "");
  const [when, setWhen] = useState(popup?.when_text ?? "");
  const [detail, setDetail] = useState(popup?.detail ?? "");
  const [src, setSrc] = useState(popup?.image_url ?? "");
  const [preset, setPreset] = useState(presetFor(popup?.cta_label ?? "", popup?.cta_href ?? ""));
  const [ctaLabel, setCtaLabel] = useState(popup?.cta_label ?? "");
  const [ctaHref, setCtaHref] = useState(popup?.cta_href ?? "");

  useEffect(() => {
    if (!state) return;
    toast({ title: state.ok ? "Saved" : "Not saved", body: state.message, tone: state.ok ? "success" : "error" });
    if (state.ok && !popup) router.push("/admin/popup");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const pick = (id: string) => {
    setPreset(id);
    const b = BUTTONS.find((x) => x.id === id)!;
    if (id !== "custom") {
      setCtaLabel(b.label);
      setCtaHref(b.href);
    }
  };

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <input type="hidden" name="id" value={popup?.id ?? ""} />
      <div className="flex flex-col gap-6">
        <section className={card}>
          <label className="flex items-start gap-3">
            <input type="checkbox" name="active" defaultChecked={popup?.active ?? true} className="mt-1 h-5 w-5 accent-[var(--color-terra)]" />
            <span>
              <span className={label}>Show this popup to visitors</span>
              <span className={hint}>Only one popup runs at a time. Turning this on turns the others off.</span>
            </span>
          </label>
        </section>
        <section className={card}>
          <ImageField title="Flyer (optional)" initial={popup?.image_url ? { url: popup.image_url, w: popup.w, h: popup.h } : undefined} onChange={setSrc} />
        </section>
        <section className={`${card} grid gap-5`}>
          <div>
            <label htmlFor="p-title" className={label}>Event name</label>
            <input id="p-title" name="title" required maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} className={input} />
          </div>
          <div>
            <label htmlFor="p-when" className={label}>When and where</label>
            <input id="p-when" name="when" maxLength={120} value={when} onChange={(e) => setWhen(e.target.value)} className={input} placeholder="Saturday, January 9 at the mandir" />
          </div>
          <div>
            <label htmlFor="p-detail" className={label}>A line or two about it</label>
            <textarea id="p-detail" name="detail" maxLength={800} rows={3} value={detail} onChange={(e) => setDetail(e.target.value)} className={input} />
          </div>
        </section>
        <section className={`${card} grid gap-5`}>
          <div>
            <label htmlFor="p-preset" className={label}>Button</label>
            <select id="p-preset" value={preset} onChange={(e) => pick(e.target.value)} className={input}>
              {BUTTONS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          {preset !== "none" && (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="cta_label" className={label}>Button text</label>
                <input id="cta_label" name="cta_label" maxLength={60} value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className={input} />
              </div>
              <div>
                <label htmlFor="cta_href" className={label}>Link</label>
                <input id="cta_href" name="cta_href" maxLength={1000} value={ctaHref} onChange={(e) => { setCtaHref(e.target.value); setPreset("custom"); }} className={input} />
              </div>
            </div>
          )}
        </section>
        <section className={`${card} grid gap-5 sm:grid-cols-2`}>
          <div>
            <label htmlFor="starts_on" className={label}>First day to show it (optional)</label>
            <input id="starts_on" name="starts_on" type="date" defaultValue={popup?.starts_on ?? ""} className={input} />
          </div>
          <div>
            <label htmlFor="ends_on" className={label}>Last day to show it</label>
            <p className={hint}>Usually the day of the event. It stops on its own after this.</p>
            <input id="ends_on" name="ends_on" type="date" defaultValue={popup?.ends_on ?? ""} className={input} />
          </div>
        </section>
        <div className="flex flex-wrap gap-3">
          <button disabled={pending} className={`${btn} btn-gold`}>{pending ? "Saving" : "Save popup"}</button>
          {popup && (
            <button
              type="button"
              disabled={deleting}
              onClick={() =>
                confirm(`Delete the “${popup.title}” popup?`) &&
                startDelete(async () => {
                  const r = await deletePopup(popup.id);
                  toast({ title: r.ok ? "Deleted" : "Didn't work", body: r.message, tone: r.ok ? "success" : "error" });
                  if (r.ok) router.push("/admin/popup");
                })
              }
              className={`${btn} text-terra-deep`}
            >
              Delete
            </button>
          )}
        </div>
      </div>
      <aside className="lg:sticky lg:top-10 lg:self-start">
        <p className="text-sm font-semibold text-ink/60">What visitors see</p>
        <div className="mt-2 overflow-hidden rounded-[1.4rem] bg-ivory shadow-[0_24px_50px_-28px_rgba(12,36,51,.7)] ring-1 ring-ink/10">
          {src && (
            <div className="relative aspect-square bg-night">
              <Image src={src} alt="" fill sizes="352px" className="object-contain" />
            </div>
          )}
          <div className="p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-terra-deep">
              <span className="h-2 w-2 rounded-full bg-gold" aria-hidden />
              Coming up at the mandir
            </p>
            <p className="mt-2 font-display text-2xl leading-tight">{title || "Event name"}</p>
            {when && <p className="mt-2 text-sm font-semibold">{when}</p>}
            {detail && <p className="mt-2 text-sm text-ink/70">{detail}</p>}
            <div className="mt-4 flex gap-2">
              {ctaLabel && <span className="rounded-full bg-gold px-4 py-2 text-sm font-semibold">{ctaLabel}</span>}
              <span className="px-2 py-2 text-sm font-semibold text-ink/60">Maybe later</span>
            </div>
          </div>
        </div>
      </aside>
    </form>
  );
}
