"use client";

import { useEffect, useState } from "react";
import { useTimers } from "./TimerSettings";
import { fmtClock, type AartiTime } from "@/content/timers";

type Next = { label: string; at: Date; minutes: number; progress: number; now: Date };

function torontoNow() {
  // the mandir keeps Brampton time, whatever the visitor's own time zone
  const s = new Date().toLocaleString("en-US", { timeZone: "America/Toronto" });
  return new Date(s);
}

const hm = (t: string) => t.split(":").map(Number) as [number, number];

function compute(aarti: AartiTime[]): Next {
  const now = torontoNow();
  const slots = aarti.map((a) => {
    const d = new Date(now);
    const [h, m] = hm(a.time);
    d.setHours(h, m, 0, 0);
    return { label: a.label, d };
  });
  let idx = slots.findIndex((s) => s.d.getTime() > now.getTime());
  let at: Date;
  let prev: Date;
  if (idx === -1) {
    idx = 0;
    at = new Date(slots[0].d);
    at.setDate(at.getDate() + 1);
    prev = slots[slots.length - 1].d;
  } else {
    at = slots[idx].d;
    prev = idx === 0 ? new Date(slots[slots.length - 1].d.getTime() - 86400000) : slots[idx - 1].d;
  }
  const minutes = Math.max(0, Math.round((at.getTime() - now.getTime()) / 60000));
  const progress = (now.getTime() - prev.getTime()) / (at.getTime() - prev.getTime());
  return { label: slots[idx].label, at, minutes, progress, now };
}

function fmtTime(d: Date) {
  return d.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" }).replace(/\./g, "");
}
function fmtIn(m: number) {
  if (m < 1) return "starting now";
  const h = Math.floor(m / 60);
  const r = m % 60;
  return `in ${h ? `${h} h ` : ""}${r} min`;
}

function useNextAarti() {
  const { aarti } = useTimers();
  const [n, setN] = useState<Next | null>(null);
  useEffect(() => {
    setN(compute(aarti));
    const id = setInterval(() => setN(compute(aarti)), 20000);
    return () => clearInterval(id);
  }, [aarti]);
  return n;
}

function useAartiList() {
  const { aarti } = useTimers();
  const t = aarti.map((a) => fmtClock(a.time));
  return t.length > 1 ? `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}` : (t[0] ?? "");
}

function Flame({ near, className = "" }: { near: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 36" className={className} aria-hidden>
      <defs>
        <radialGradient id="fl" cx="50%" cy="70%" r="60%">
          <stop offset="0%" stopColor="#fff6d6" />
          <stop offset="45%" stopColor="#f3dc8c" />
          <stop offset="100%" stopColor="#e6bc2e" />
        </radialGradient>
      </defs>
      <path
        className="flame"
        style={{ animationDuration: near ? "0.8s" : "1.8s" }}
        d="M12 2C9 9 5 13 5 20a7 7 0 0 0 14 0c0-7-4-11-7-18z"
        fill="url(#fl)"
      />
    </svg>
  );
}

/** Compact chip for the hero. */
export function AartiChip() {
  const n = useNextAarti();
  const list = useAartiList();
  return (
    <div className="inline-flex items-center gap-3 rounded-full bg-white/8 py-2 pl-3 pr-5 text-ivory ring-1 ring-ivory/15 backdrop-blur-sm" aria-live="polite">
      <Flame near={!!n && n.minutes < 30} className="h-7 w-5" />
      <span className="text-sm leading-tight">
        {n ? (
          <>
            <span className="block font-semibold">
              {n.label} at {fmtTime(n.at)}
            </span>
            <span className="text-ivory/70">{fmtIn(n.minutes)}</span>
          </>
        ) : (
          <span className="block font-semibold">Aarti at {list}</span>
        )}
      </span>
    </div>
  );
}

/** The full dial: a ring for the day with the three aartis marked and a flame riding toward the next one. */
export function AartiDial() {
  const n = useNextAarti();
  const { aarti } = useTimers();
  const list = useAartiList();
  const R = 120;
  const C = 2 * Math.PI * R;
  const dayFrac = n ? (n.now.getHours() * 60 + n.now.getMinutes()) / 1440 : 0;
  const near = !!n && n.minutes < 30;
  const markers = aarti.map((a) => (hm(a.time)[0] * 60 + hm(a.time)[1]) / 1440);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[340px]">
      <svg viewBox="0 0 300 300" className="h-full w-full -rotate-90">
        <circle cx="150" cy="150" r={R} fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="2" />
        <circle
          cx="150"
          cy="150"
          r={R}
          fill="none"
          stroke="#e6bc2e"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - dayFrac)}
          style={{ transition: "stroke-dashoffset 1s var(--ease-river)" }}
        />
        {markers.map((m, i) => {
          const a = m * Math.PI * 2;
          return <circle key={i} cx={150 + R * Math.cos(a)} cy={150 + R * Math.sin(a)} r="7" fill="#fbf7ec" stroke="#ab725f" strokeWidth="2" />;
        })}
        {/* hour ticks */}
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i / 24) * Math.PI * 2;
          const r1 = R + 14;
          const r2 = R + (i % 6 === 0 ? 24 : 19);
          return (
            <line key={i} x1={150 + r1 * Math.cos(a)} y1={150 + r1 * Math.sin(a)} x2={150 + r2 * Math.cos(a)} y2={150 + r2 * Math.sin(a)} stroke="currentColor" strokeOpacity=".3" strokeWidth="1.2" />
          );
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center" aria-live="polite">
        <div>
          <div className={`mx-auto mb-1 w-fit transition-transform duration-700 ${near ? "scale-125" : ""}`}>
            <Flame near={near} className="h-12 w-8 drop-shadow-[0_0_14px_rgba(230,188,46,0.7)]" />
          </div>
          {n ? (
            <>
              <p className="text-sm text-current/70">Next: {n.label.toLowerCase()}</p>
              <p className="font-display text-4xl">{fmtTime(n.at)}</p>
              <p className="text-sm font-semibold text-terra-deep">{fmtIn(n.minutes)}</p>
            </>
          ) : (
            <p className="font-display text-2xl">{list}</p>
          )}
        </div>
      </div>
    </div>
  );
}
