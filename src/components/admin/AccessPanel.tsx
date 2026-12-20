"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { decideRequest, setRole, type Result } from "@/app/admin/actions";
import { useToast } from "@/components/ui/Toast";
import type { RequestRow, StaffRow } from "@/lib/admin-data";
import type { Role } from "@/lib/staff";
import { btn, btnSmall, card, hint, input, label } from "./ui";

type RoleInfo = { value: Role; label: string; can: string };

function Avatar({ name, image }: { name: string; image: string | null }) {
  return image ? (
    <Image src={image} alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full" unoptimized />
  ) : (
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-terra font-bold text-ivory">{name.slice(0, 1)}</span>
  );
}

export default function AccessPanel({ requests, staff, roles, meId }: { requests: RequestRow[]; staff: StaffRow[]; roles: RoleInfo[]; meId: string }) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const [picks, setPicks] = useState<Record<string, Role>>({});
  const [state, action, saving] = useActionState<Result | null, FormData>(setRole, null);
  const [target, setTarget] = useState("");
  const [targetRole, setTargetRole] = useState<string>("editor");
  const run = (fn: () => Promise<Result>) =>
    start(async () => {
      const r = await fn();
      toast({ title: r.ok ? "Done" : "Didn't work", body: r.message, tone: r.ok ? "success" : "error" });
    });
  useEffect(() => {
    if (state) toast({ title: state.ok ? "Access updated" : "Not changed", body: state.message, tone: state.ok ? "success" : "error" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  const roleLabel = (r: Role) => roles.find((x) => x.value === r)!.label;

  return (
    <div className="grid gap-8">
      <section aria-labelledby="req-h">
        <h2 id="req-h" className="font-display text-2xl">Waiting for approval</h2>
        {requests.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-white/60 p-5 text-ink/60 ring-1 ring-ink/10">No one is waiting. New requests show up here after someone signs in and asks.</p>
        ) : (
          <ul className={`mt-4 grid gap-3 ${pending ? "opacity-70" : ""}`}>
            {requests.map((r) => (
              <li key={r.id} className={`${card} flex flex-col gap-4 md:flex-row md:items-center`}>
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <Avatar name={r.name} image={r.image} />
                  <div className="min-w-0">
                    <p className="font-semibold">{r.name}</p>
                    <p className="truncate text-sm text-ink/60">{r.email}</p>
                    <p className="mt-1 text-sm text-ink/50">
                      ID <code>{r.id}</code>
                    </p>
                    {r.note && <p className="mt-2 rounded-xl bg-ivory px-3 py-2 text-sm">“{r.note}”</p>}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="sr-only" htmlFor={`role-${r.id}`}>Role for {r.name}</label>
                  <select id={`role-${r.id}`} value={picks[r.id] ?? "editor"} onChange={(e) => setPicks({ ...picks, [r.id]: e.target.value as Role })} className="rounded-full bg-ivory px-3 py-2 text-sm font-semibold ring-1 ring-ink/15">
                    {roles.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
                  </select>
                  <button type="button" disabled={pending} onClick={() => run(() => decideRequest(r.id, picks[r.id] ?? "editor"))} className={`${btnSmall} bg-leaf/90 text-ink ring-0 hover:!bg-ink`}>
                    Approve
                  </button>
                  <button type="button" disabled={pending} onClick={() => run(() => decideRequest(r.id, null))} className={`${btnSmall} text-terra-deep`}>
                    Decline
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="staff-h">
        <h2 id="staff-h" className="font-display text-2xl">People with access</h2>
        <ul className="mt-4 grid gap-2">
          {staff.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-ink/10">
              <Avatar name={s.name} image={s.image} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {s.name} {s.id === meId && <span className="text-sm font-normal text-ink/50">(you)</span>}
                </p>
                <p className="truncate text-sm text-ink/60">{s.email}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-bold ${s.role === "super_admin" ? "bg-gold text-ink" : s.role === "admin" ? "bg-ganga/15 text-ganga-deep" : "bg-ink/10"}`}>{roleLabel(s.role)}</span>
              <button type="button" onClick={() => { setTarget(s.id); setTargetRole(s.role); document.getElementById("grant")?.scrollIntoView({ behavior: "smooth", block: "center" }); }} className={btnSmall}>
                Change
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="grant-h" className={card} id="grant">
        <h2 id="grant-h" className="font-display text-2xl">Give, change or remove access by ID</h2>
        <p className={hint}>Ask the person to sign in once. Their account ID is shown on their screen; paste it here.</p>
        <form action={action} className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1fr)_14rem_auto] md:items-end">
          <div>
            <label htmlFor="user_id" className={label}>Account ID</label>
            <input id="user_id" name="user_id" required maxLength={100} value={target} onChange={(e) => setTarget(e.target.value.trim())} className={`${input} font-mono text-sm`} />
          </div>
          <div>
            <label htmlFor="grant-role" className={label}>Access</label>
            <select id="grant-role" name="role" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className={input}>
              {roles.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
              <option value="none">Remove access</option>
            </select>
          </div>
          <button disabled={saving} className={`${btn} btn-ink`}>{saving ? "Saving" : "Save"}</button>
        </form>
        <dl className="mt-6 grid gap-3 border-t border-ink/10 pt-5 md:grid-cols-3">
          {roles.map((r) => (
            <div key={r.value}>
              <dt className="font-semibold">{r.label}</dt>
              <dd className="text-sm text-ink/60">{r.can}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
