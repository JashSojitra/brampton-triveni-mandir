"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { deletePopup, savePopup, type Result } from "@/app/admin/actions";
import { useToast } from "@/components/ui/Toast";
import type { PopupRow } from "@/lib/content";
import ImageField from "./ImageField";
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
  const [kind, setKind] = useState<"event" | "announcement">(popup?.kind ?? "event");
  const [ctaLabel, setCtaLabel] = useState(popup?.cta_label || "Register now");
  const [ctaHref, setCtaHref] = useState(popup?.cta_href ?? "");
  const isEvent = kind === "event";

  useEffect(() => {
    if (!state) return;
    toast({ title: state.ok ? "Saved" : "Not saved", body: state.message, tone: state.ok ? "success" : "error" });
    if (state.ok && !popup) router.push("/admin/popup");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <input type="hidden" name="id" value={popup?.id ?? ""} />
      <input type="hidden" name="kind" value={kind} />
      <div className="flex flex-col gap-6">
        <fieldset className={card}>
          <legend className="sr-only">Type of popup</legend>
          <p className={label}>What kind of popup?</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {([
              ["event", "Event", "Flyer, date and a Register button that opens your Google Form."],
              ["announcement", "Announcement", "A message for everyone, like a spoof call warning. Just a Got it button."],
            ] as const).map(([v, t, d]) => (
              <label
                key={v}
                className={`flex cursor-pointer gap-3 rounded-xl p-4 ring-1 transition-colors ${kind === v ? "bg-gold/20 ring-2 ring-gold" : "bg-ivory ring-ink/15 hover:ring-ink/40"}`}
              >
                <input type="radio" name="kind_pick" value={v} checked={kind === v} onChange={() => setKind(v)} className="mt-1 h-4 w-4 accent-[var(--color-terra)]" />
                <span>
                  <span className="block font-semibold">{t}</span>
                  <span className="block text-sm text-ink/65">{d}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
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
          <ImageField title={isEvent ? "Flyer" : "Image (optional)"} initial={popup?.image_url ? { url: popup.image_url, w: popup.w, h: popup.h } : undefined} onChange={setSrc} />
        </section>
        <section className={`${card} grid gap-5`}>
          <div>
            <label htmlFor="p-title" className={label}>{isEvent ? "Event name" : "Headline"}</label>
            <input id="p-title" name="title" required maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} className={input} placeholder={isEvent ? "Bhajan Jam" : "Beware of spoof calls"} />
          </div>
          <div>
            <label htmlFor="p-when" className={label}>{isEvent ? "When and where" : "Date or line under the headline (optional)"}</label>
            <input id="p-when" name="when" maxLength={120} value={when} onChange={(e) => setWhen(e.target.value)} className={input} placeholder={isEvent ? "Saturday, January 9, 6 to 8 pm at the mandir" : "Posted December 2026"} />
          </div>
          <div>
            <label htmlFor="p-detail" className={label}>{isEvent ? "A line or two about it" : "Message"}</label>
            <textarea id="p-detail" name="detail" maxLength={800} rows={isEvent ? 3 : 5} value={detail} onChange={(e) => setDetail(e.target.value)} className={input} />
          </div>
        </section>
        {isEvent && (
          <section className={`${card} grid gap-5`}>
            <div>
              <label htmlFor="cta_href" className={label}>Registration link (Google Form)</label>
              <p className={hint}>Paste the form&apos;s link. Leave it empty if people don&apos;t need to register.</p>
              <input id="cta_href" name="cta_href" type="url" maxLength={1000} value={ctaHref} onChange={(e) => setCtaHref(e.target.value.trim())} className={input} placeholder="https://forms.gle/…" />
            </div>
            {ctaHref && (
              <div>
                <label htmlFor="cta_label" className={label}>Button text</label>
                <input id="cta_label" name="cta_label" maxLength={60} value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} className={input} />
              </div>
            )}
          </section>
        )}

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
              {isEvent ? "Coming up at the mandir" : "A message from the mandir"}
            </p>
            <p className="mt-2 font-display text-2xl leading-tight">{title || (isEvent ? "Event name" : "Headline")}</p>
            {when && <p className="mt-2 text-sm font-semibold">{when}</p>}
            {detail && <p className="mt-2 whitespace-pre-line text-sm text-ink/70">{detail}</p>}
            <div className="mt-4 flex gap-2">
              {isEvent && ctaHref ? (
                <>
                  <span className="rounded-full bg-gold px-4 py-2 text-sm font-semibold">{ctaLabel || "Register now"}</span>
                  <span className="px-2 py-2 text-sm font-semibold text-ink/60">Maybe later</span>
                </>
              ) : (
                <span className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-ivory">Got it</span>
              )}
            </div>
          </div>
        </div>
      </aside>
    </form>
  );
}
