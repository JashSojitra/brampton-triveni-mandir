"use client";

import { useState, useTransition } from "react";
import { resetInstagramReminder } from "@/app/admin/actions";
import { btnSmall, card } from "@/components/admin/ui";

type Status =
  | { connected: false }
  | { connected: true; daysLeft: number | null; lastError: string | null; reminderDue: string; reminderDaysLeft: number; needsRenewal: boolean; reminderSoon: boolean };

const fmt = new Intl.DateTimeFormat("en-CA", { month: "long", day: "numeric", year: "numeric" });

export default function ConnectionCard({ ig }: { ig: Status }) {
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  if (!ig.connected) return <div className={`${card} mb-8`}>Instagram isn&apos;t connected yet.</div>;

  const tone = ig.needsRenewal ? "ring-terra/60 bg-terra/10" : ig.reminderSoon ? "ring-gold/60 bg-gold/15" : "";
  const overdue = ig.reminderDaysLeft <= 0;
  return (
    <section className={`${card} mb-8 ${tone}`} aria-labelledby="ig-conn">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="ig-conn" className="font-display text-2xl text-ink">Instagram connection</h2>
          <p className="mt-1 text-sm text-ink/75">
            {ig.needsRenewal
              ? `Needs renewing: ${ig.lastError ?? "the key is about to run out"}. Ask Jash for a new key.`
              : "Working. The key doesn't expire on its own, but Meta can cancel it after a password change, so check it now and then."}
          </p>
        </div>
        <div className="text-right">
          <p className="font-display text-4xl leading-none text-ink">{overdue ? "Due" : ig.reminderDaysLeft}</p>
          <p className="text-xs text-ink/60">{overdue ? "check it now" : "days until the next check"}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-ink/70">
        <span>Next check: {fmt.format(new Date(`${ig.reminderDue}T12:00:00`))}</span>
        <button
          type="button"
          className={btnSmall}
          disabled={pending}
          onClick={() => start(async () => setMsg((await resetInstagramReminder()).message))}
        >
          Checked it, reset the timer
        </button>
        <span role="status" aria-live="polite">{msg}</span>
      </div>
    </section>
  );
}
