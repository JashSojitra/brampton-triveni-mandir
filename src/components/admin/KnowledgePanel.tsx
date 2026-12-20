"use client";

import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { deleteKnowledge, rebuildKnowledge, resetKnowledge, saveKnowledge, toggleKnowledge, type Result } from "@/app/admin/actions";
import { useToast } from "@/components/ui/Toast";
import type { KnowledgeRow } from "@/lib/knowledge";
import { btn, btnSmall, card, hint, input, label } from "./ui";

type Props = { rows: KnowledgeRow[]; liveKeys: string[]; sections: string[]; preview: string; today: string; aiOn: boolean };

export default function KnowledgePanel({ rows, liveKeys, sections, preview, today, aiOn }: Props) {
  const [pending, start] = useTransition();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const live = useMemo(() => new Set(liveKeys), [liveKeys]);

  const run = (fn: () => Promise<Result>) =>
    start(async () => {
      const r = await fn();
      toast({ title: r.ok ? "Done" : "Didn't work", body: r.message, tone: r.ok ? "success" : "error" });
    });

  const allSections = useMemo(() => [...new Set([...sections, ...rows.map((r) => r.section)])], [sections, rows]);
  const t = query.trim().toLowerCase();
  const shown = rows.filter((r) => !t || `${r.section} ${r.title} ${r.body}`.toLowerCase().includes(t));
  const grouped = allSections.map((s) => ({ s, items: shown.filter((r) => r.section === s) })).filter((g) => g.items.length);
  const on = rows.filter((r) => r.enabled && !(r.expires_on && r.expires_on < today)).length;
  const yours = rows.filter((r) => !r.auto_key).length;
  const edited = rows.filter((r) => r.edited).length;

  return (
    <div className={pending ? "opacity-80" : ""} aria-busy={pending}>
      <div className={`${card} mb-6 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center`}>
        <div>
          <p className="font-semibold text-ink">
            {on} entries in use · {yours} added by you · {edited} edited by you
          </p>
          <p className={hint}>
            {aiOn
              ? "The assistant on the site is answering from this now."
              : "The AI assistant isn't connected yet, so the site uses its built-in answers for now. Everything here is ready for when the AI key is added."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={`${btnSmall} bg-gold ring-gold`} onClick={() => setAdding((v) => !v)}>
            {adding ? "Close" : "Add an answer"}
          </button>
          <button type="button" className={btnSmall} disabled={pending} onClick={() => run(rebuildKnowledge)}>
            Refresh from the site
          </button>
          <button type="button" className={btnSmall} onClick={() => setShowPreview((v) => !v)}>
            {showPreview ? "Hide" : "See"} what the AI reads
          </button>
        </div>
      </div>

      {adding && (
        <div className={`${card} mb-6`}>
          <EntryForm sections={allSections} onDone={() => setAdding(false)} />
        </div>
      )}

      {showPreview && (
        <div className={`${card} mb-6`}>
          <p className="font-semibold text-ink">Exactly what the assistant is given</p>
          <p className={hint}>{preview.length.toLocaleString()} characters. Switched-off and ended entries are left out.</p>
          <pre className="mt-3 max-h-[28rem] overflow-auto whitespace-pre-wrap rounded-xl bg-ivory p-4 text-sm leading-relaxed text-ink/85 ring-1 ring-ink/10">{preview}</pre>
        </div>
      )}

      <label htmlFor="kb-search" className="sr-only">Search the knowledge</label>
      <input id="kb-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search, e.g. parking, Kathak, Sundarkand" className={`${input} mb-6 max-w-md`} />

      {grouped.length === 0 && <p className="text-ink/70">Nothing matches that.</p>}
      {grouped.map(({ s, items }) => (
        <section key={s} className="mb-8">
          <h2 className="mb-3 font-display text-2xl text-ink">{s}</h2>
          <ul className="grid gap-3">
            {items.map((r) => (
              <Entry key={r.id} r={r} today={today} orphan={!!r.auto_key && !live.has(r.auto_key)} sections={allSections} pending={pending} run={run} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Entry({ r, today, orphan, sections, pending, run }: { r: KnowledgeRow; today: string; orphan: boolean; sections: string[]; pending: boolean; run: (fn: () => Promise<Result>) => void }) {
  const [editing, setEditing] = useState(false);
  const ended = !!r.expires_on && r.expires_on < today;
  const badge = !r.auto_key
    ? { text: "Added by you", cls: "bg-ganga/15 text-ganga-deep" }
    : r.edited
      ? { text: "Edited by you", cls: "bg-gold/30 text-ink" }
      : { text: "Automatic", cls: "bg-ink/10 text-ink/70" };

  return (
    <li className={`rounded-2xl bg-white p-4 ring-1 ring-ink/10 ${!r.enabled || ended ? "opacity-60" : ""}`}>
      {editing ? (
        <EntryForm row={r} sections={sections} onDone={() => setEditing(false)} />
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.cls}`}>{badge.text}</span>
              {!r.enabled && <span className="rounded-full bg-ink/10 px-2.5 py-0.5 text-xs font-bold text-ink/70">Off</span>}
              {ended && <span className="rounded-full bg-terra/15 px-2.5 py-0.5 text-xs font-bold text-terra-deep">Ended</span>}
            </div>
            <p className="mt-1.5 font-semibold text-ink">{r.title}</p>
            <p className="mt-0.5 whitespace-pre-line text-sm text-ink/75">{r.body}</p>
            {r.edited && !orphan && <p className="mt-1.5 text-xs text-ink/55">It no longer updates with the site. Put it back to automatic to follow the site again.</p>}
            {orphan && <p className="mt-1.5 text-xs font-semibold text-terra-deep">What this came from is gone from the site. Switch it off or delete it if it&apos;s out of date.</p>}
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button type="button" className={btnSmall} disabled={pending} onClick={() => setEditing(true)}>Edit</button>
            <button type="button" className={btnSmall} disabled={pending} onClick={() => run(() => toggleKnowledge(r.id, !r.enabled))}>
              {r.enabled ? "Switch off" : "Switch on"}
            </button>
            {r.edited && (
              <button type="button" className={btnSmall} disabled={pending} onClick={() => run(() => resetKnowledge(r.id))}>
                Back to automatic
              </button>
            )}
            {!r.auto_key && (
              <button
                type="button"
                className={`${btnSmall} text-terra-deep`}
                disabled={pending}
                onClick={() => confirm(`Delete “${r.title}”? This can't be undone.`) && run(() => deleteKnowledge(r.id))}
              >
                Delete
              </button>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

function EntryForm({ row, sections, onDone }: { row?: KnowledgeRow; sections: string[]; onDone: () => void }) {
  const [state, action, pending] = useActionState(saveKnowledge, null);
  const toast = useToast();
  useEffect(() => {
    if (!state) return;
    toast({ title: state.ok ? "Saved" : "Didn't work", body: state.message, tone: state.ok ? "success" : "error" });
    if (state.ok) onDone();
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  const id = row?.id ?? "new";
  return (
    <form action={action} className="grid gap-4">
      {row && <input type="hidden" name="id" value={row.id} />}
      {row?.auto_key && !row.edited && (
        <p className="rounded-xl bg-gold/15 p-3 text-sm text-ink/80">
          This was written from the site. Once you save your version, it stops updating on its own. You can put it back to automatic any time.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-[14rem_1fr]">
        <div>
          <label htmlFor={`section-${id}`} className={label}>Section</label>
          <input id={`section-${id}`} name="section" list={`sections-${id}`} defaultValue={row?.section ?? "Questions and answers"} maxLength={80} className={input} />
          <datalist id={`sections-${id}`}>{sections.map((s) => <option key={s} value={s} />)}</datalist>
        </div>
        <div>
          <label htmlFor={`title-${id}`} className={label}>{row?.auto_key ? "Title" : "Question or title"}</label>
          <input id={`title-${id}`} name="title" required maxLength={160} defaultValue={row?.title ?? ""} placeholder="Is the mandir wheelchair accessible?" className={input} />
        </div>
      </div>
      <div>
        <label htmlFor={`body-${id}`} className={label}>Answer or facts</label>
        <p className={hint}>Plain sentences. The assistant only says what&apos;s written here, so be exact about dates, times and who to contact. No prices.</p>
        <textarea id={`body-${id}`} name="body" required maxLength={4000} rows={4} defaultValue={row?.body ?? ""} className={input} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button disabled={pending} className={`${btn} btn-gold`}>{pending ? "Saving" : row ? "Save" : "Add"}</button>
        <button type="button" onClick={onDone} className={`${btn} text-ink/70 hover:text-ink`}>Cancel</button>
      </div>
    </form>
  );
}
