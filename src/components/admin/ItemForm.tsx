"use client";

import { useActionState, useEffect, useState } from "react";
import { parseWhen } from "@/lib/parse-when";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveItem, type Result } from "@/app/admin/actions";
import { useToast } from "@/components/ui/Toast";
import type { ItemRow, Kind } from "@/lib/content";
import ImageField from "./ImageField";
import { BUTTONS, presetFor, TAGS } from "./presets";
import { btn, card, hint, input, label } from "./ui";

const KIND_LABEL: Record<Kind, string> = { event: "Event", notice: "Notice or announcement", class: "Class" };
const back = (k: Kind) => (k === "class" ? "/admin/classes" : "/admin/events");

export default function ItemForm({ item, kind: startKind }: { item?: ItemRow | null; kind: Kind }) {
  const [state, action, pending] = useActionState<Result | null, FormData>(saveItem, null);
  const toast = useToast();
  const router = useRouter();
  const [kind, setKind] = useState<Kind>(item?.kind ?? startKind);
  const [title, setTitle] = useState(item?.title ?? "");
  const [when, setWhen] = useState(item?.when_text ?? "");
  const [tag, setTag] = useState(item?.tag ?? "");
  const [preset, setPreset] = useState(presetFor(item?.action_label ?? "", item?.action_href ?? ""));
  const [btnLabel, setBtnLabel] = useState(item?.action_label ?? "");
  const [btnHref, setBtnHref] = useState(item?.action_href ?? "");
  const [src, setSrc] = useState(item?.image_url ?? "");
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
  const [startVal, setStartVal] = useState(item?.starts_local ?? "");
  const [endVal, setEndVal] = useState(item?.ends_local ?? "");
  // dates follow the When line until someone sets them by hand
  const [auto, setAuto] = useState(() => !item?.starts_local || parseWhen(item.when_text, today)?.start === item.starts_local);
  const parsed = kind === "class" ? null : parseWhen(when, today);
  const onWhen = (v: string) => {
    setWhen(v);
    if (!auto || kind === "class") return;
    const p = parseWhen(v, today);
    setStartVal(p?.start ?? "");
    setEndVal(p?.start ? p.end ?? "" : "");
  };

  useEffect(() => {
    if (!state) return;
    toast({ title: state.ok ? "Saved" : "Not saved", body: state.message, tone: state.ok ? "success" : "error" });
    if (state.ok) router.push(back(kind));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const pick = (id: string) => {
    setPreset(id);
    const b = BUTTONS.find((x) => x.id === id)!;
    if (id !== "custom") {
      setBtnLabel(b.label);
      setBtnHref(b.href);
    }
  };

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <input type="hidden" name="id" value={item?.id ?? ""} />
      <div className="flex flex-col gap-6">
        <section className={card}>
          <ImageField initial={item ? { url: item.image_url, w: item.w, h: item.h } : undefined} onChange={setSrc} />
        </section>

        <section className={`${card} grid gap-5`}>
          <div>
            <label htmlFor="kind" className={label}>Where it shows</label>
            <select id="kind" name="kind" value={kind} onChange={(e) => setKind(e.target.value as Kind)} className={input}>
              {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
                <option key={k} value={k}>{KIND_LABEL[k]}{k === "class" ? " (Learn page and classes strip)" : " (events strip)"}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="title" className={label}>Title</label>
            <input id="title" name="title" required maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} className={input} placeholder={kind === "class" ? "Kathak class" : "Bhajan Jam"} />
          </div>
          <div>
            <label htmlFor="when" className={label}>When</label>
            <p className={hint}>Write it the way people say it, e.g. &quot;Sundays, 3 to 4:30 pm&quot; or &quot;Saturday, January 9&quot;.</p>
            <input id="when" name="when" maxLength={120} value={when} onChange={(e) => onWhen(e.target.value)} className={input} />
            {kind !== "class" && parsed && (
              <p className="mt-2 text-sm text-ink/70">
                {parsed.start
                  ? auto
                    ? <>Timer: <strong>{fmtLocal(parsed.start)}{parsed.end ? `, until ${fmtTime(parsed.end)}` : ""}</strong>. Filled in below for you.</>
                    : <>We read <strong>{fmtLocal(parsed.start)}</strong> here. <button type="button" className="underline" onClick={() => { setAuto(true); setStartVal(parsed.start!); setEndVal(parsed.end ?? ""); }}>Use it for the timer</button></>
                  : <>Found the date ({fmtDay(parsed.date)}). Add a time, like &quot;6 to 8 pm&quot;, to put it on the timer.</>}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="detail" className={label}>Details</label>
            <p className={hint}>Shown when someone opens the flyer. One or two sentences. Don&apos;t include prices.</p>
            <textarea id="detail" name="detail" maxLength={1200} rows={3} defaultValue={item?.detail ?? ""} className={input} />
          </div>
          <div>
            <label htmlFor="tag" className={label}>Label on the card (optional)</label>
            <input id="tag" name="tag" list="tag-list" maxLength={30} value={tag} onChange={(e) => setTag(e.target.value)} className={input} />
            <datalist id="tag-list">{TAGS.map((t) => <option key={t} value={t} />)}</datalist>
          </div>
        </section>

        <section className={`${card} grid gap-5`}>
          <div>
            <label htmlFor="preset" className={label}>Button</label>
            <select id="preset" value={preset} onChange={(e) => pick(e.target.value)} className={input}>
              {BUTTONS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          {preset !== "none" && (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="action_label" className={label}>Button text</label>
                <input id="action_label" name="action_label" maxLength={60} value={btnLabel} onChange={(e) => setBtnLabel(e.target.value)} className={input} />
              </div>
              <div>
                <label htmlFor="action_href" className={label}>Link</label>
                <input id="action_href" name="action_href" maxLength={1000} value={btnHref} onChange={(e) => { setBtnHref(e.target.value); setPreset("custom"); }} className={input} placeholder="https://… or /events" />
              </div>
            </div>
          )}
        </section>

        {kind !== "class" && (
          <section className={`${card} grid gap-5`}>
            <div>
              <p className={label}>Date and time (optional)</p>
              <p className={hint}>
                Filled in from the When line when it has a date and time. It shows in the &quot;Next at the mandir&quot; timer, and the flyer comes down on its own after the day. Change it here if the reading is wrong.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="starts_local" className={label}>Starts</label>
                <input id="starts_local" name="starts_local" type="datetime-local" value={startVal} onChange={(e) => { setAuto(false); setStartVal(e.target.value); }} className={input} />
              </div>
              <div>
                <label htmlFor="ends_local" className={label}>Ends</label>
                <input id="ends_local" name="ends_local" type="datetime-local" value={endVal} onChange={(e) => { setAuto(false); setEndVal(e.target.value); }} className={input} />
                <p className={hint}>Leave empty and it counts as two hours.</p>
              </div>
            </div>
          </section>
        )}

        <section className={`${card} grid gap-5 sm:grid-cols-2`}>
          <label className="flex items-start gap-3">
            <input type="checkbox" name="visible" defaultChecked={item?.visible ?? true} className="mt-1 h-5 w-5 accent-[var(--color-terra)]" />
            <span>
              <span className={label}>Show on the website</span>
              <span className={hint}>Untick to keep it as a draft.</span>
            </span>
          </label>
          <div>
            <label htmlFor="hide_after" className={label}>Take it down after (optional)</label>
            <p className={hint}>It disappears on its own the day after this date. Events with a date do this automatically.</p>
            <input id="hide_after" name="hide_after" type="date" defaultValue={item?.hide_after ?? ""} className={input} />
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <button disabled={pending} className={`${btn} btn-gold`}>{pending ? "Saving" : item ? "Save changes" : "Add to the site"}</button>
          <Link href={back(kind)} className={`${btn} text-ink/70 hover:text-ink`}>Cancel</Link>
        </div>
      </div>

      <aside className="lg:sticky lg:top-10 lg:self-start">
        <p className="text-sm font-semibold text-ink/60">Preview</p>
        <Preview src={src} title={title} when={when} tag={tag} />
      </aside>
    </form>
  );
}

const fmtLocal = (v: string) =>
  new Date(`${v}:00Z`).toLocaleString("en-CA", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const fmtTime = (v: string) => new Date(`${v}:00Z`).toLocaleTimeString("en-CA", { timeZone: "UTC", hour: "numeric", minute: "2-digit" });
const fmtDay = (v: string) => new Date(`${v}T00:00:00Z`).toLocaleDateString("en-CA", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" });

function Preview({ src, title, when, tag }: { src: string; title: string; when: string; tag: string }) {
  return (    <div className="mt-2 overflow-hidden rounded-[1.4rem] bg-night text-ivory shadow-[0_20px_40px_-24px_rgba(12,36,51,.7)]">
      <div className="relative aspect-[4/5]">
        {src ? <Image src={src} alt="" fill sizes="288px" className="object-contain" /> : <div className="grid h-full place-items-center text-ivory/40">No flyer yet</div>}
        {tag && <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink">{tag}</span>}
      </div>
      <div className="p-4">
        <p className="font-display text-xl leading-tight">{title || "Title"}</p>
        {when && <p className="mt-1 text-sm text-ivory/70">{when}</p>}
      </div>
    </div>
  );
}
