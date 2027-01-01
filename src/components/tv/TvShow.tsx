"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TvData } from "@/lib/tv";
import type { WhatsOnItem } from "@/content/whatsOn";
import { DAYS, fmtClock, fmtRange } from "@/content/timers";
import { settings } from "@/content/site";
import { flyerLive, type TvBuiltin, type TvFlyer } from "@/content/tv";
import { countdown, upcoming, when as whenText, type Next } from "@/components/NextEvent";
import s from "./tv.module.css";

type Links = Record<string, string>;
type Slide = { key: string; dur: number; node: (dur: number) => React.ReactNode; images: string[] };

const SITE = "https://bramptontrivenimandir.com";
const STORE = "triveni-tv-data";
const TZ = "America/Toronto";
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");
const C = { gold: "#e6bc2e", goldSoft: "#f3dc8c", ganga: "#3e94b8", leaf: "#8ca43e", terra: "#ab725f", terraDeep: "#8a5443", ink: "#3b2a22", ivory: "#fbf7ec", sand: "#f2ead6", night: "#0c2433" };

/** Same-origin resized copy, so the offline cache keeps it. */
const img = (src: string, w = 1920) => (src.startsWith("/_next/") ? src : `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`);
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: TZ });
const linkFor = (it: WhatsOnItem, fallback: string) => {
  const h = it.action?.href;
  return h && /^(https?:|\/)/.test(h) ? (h.startsWith("/") ? SITE + h : h) : SITE + fallback;
};

/** Past events come down on their own, even between data refreshes. */
function current(items: WhatsOnItem[]) {
  const t = today();
  const now = Date.now();
  return items.filter((it) => {
    if (it.hideAfter && it.hideAfter < t) return false;
    if (it.endsAt && new Date(it.endsAt).getTime() < now) return false;
    if (!it.endsAt && !it.hideAfter && it.startsAt && it.startsAt.slice(0, 10) < t) return false;
    return true;
  });
}

const torontoNow = () => new Date(new Date().toLocaleString("en-US", { timeZone: TZ }));
const clockText = (d: Date) => d.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" }).replace(/\./g, "");

function useNow(ms = 15000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(torontoNow());
    const id = setInterval(() => setNow(torontoNow()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** The next aarti today, or the first one tomorrow. */
function nextAarti(data: TvData, now: Date) {
  const list = [...data.timers.aarti].sort((a, b) => a.time.localeCompare(b.time));
  if (!list.length) return null;
  const mins = now.getHours() * 60 + now.getMinutes();
  const at = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const later = list.find((a) => at(a.time) > mins);
  const a = later ?? list[0];
  let left = at(a.time) - mins;
  if (!later) left += 24 * 60;
  const h = Math.floor(left / 60);
  return { ...a, left: left < 1 ? "Starting now" : `in ${h ? `${h} h ` : ""}${left % 60} min`, tomorrow: !later };
}

/* ---------- small pieces ---------- */

const ICON: Record<string, string> = {
  camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2v2M14 18h2v2",
  tap: "M9 11V5a1.5 1.5 0 013 0v6M12 10a1.5 1.5 0 013 0v1M15 11a1.5 1.5 0 013 0v4a6 6 0 01-6 6h-1a5 5 0 01-4-2l-3-4a1.5 1.5 0 012-2l2 1.5",
  bell: "M6 16V11a6 6 0 1112 0v5l1.5 2h-15zM10 20.5a2 2 0 004 0",
  form: "M8 3h8v3H8zM6 4.5H5V21h14V4.5h-1M8 11h8M8 15h6",
  people: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.3a3.5 3.5 0 010 6.4M18 14.2c2 .8 3.5 2.9 3.5 5.8",
  book: "M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11",
  wave: "M7 12V6.5a1.5 1.5 0 013 0V11M10 11V5a1.5 1.5 0 013 0v6M13 11V6a1.5 1.5 0 013 0v7a7 7 0 01-7 7 6 6 0 01-5-3l-2-3.5a1.5 1.5 0 012.5-1.5L7 14",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  play: "M4 5h16v14H4zM10 9l5 3-5 3z",
  hall: "M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z",
  mat: "M4 7h16v10H4zM4 7a2 2 0 100 4M20 13a2 2 0 100 4",
  robot: "M6 9h12v10H6zM12 5v4M9 13h.01M15 13h.01M9 16h6M3 13v3M21 13v3M12 3.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3",
  code: "M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14",
  chip: "M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4",
  brain: "M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 003 3h1V4zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-3 3h-1V4z",
  rings: "M9 20a5.5 5.5 0 100-11 5.5 5.5 0 000 11zM15 15a5.5 5.5 0 100-11 5.5 5.5 0 000 11z",
  heart: "M12 20s-7-4.5-9-9a4.5 4.5 0 018-3.5A4.5 4.5 0 0121 11c-2 4.5-9 9-9 9z",
};

function Icon({ name, bg = C.night, fg = C.gold, size = 84 }: { name: string; bg?: string; fg?: string; size?: number }) {
  return (
    <span className={s.icon} style={{ background: bg, color: fg, width: size, height: size, borderRadius: size * 0.29 }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{ width: size * 0.55, height: size * 0.55 }} aria-hidden>
        <path d={ICON[name]} />
      </svg>
    </span>
  );
}

function Flame({ size = 120 }: { size?: number }) {
  return (
    <svg viewBox="0 0 60 80" width={size * 0.75} height={size} aria-hidden style={{ flexShrink: 0 }}>
      <defs>
        <radialGradient id="tv-flame" cx="50%" cy="70%" r="60%">
          <stop offset="0" stopColor="#fff7d6" />
          <stop offset=".45" stopColor="#f3dc8c" />
          <stop offset="1" stopColor="#e07a2e" />
        </radialGradient>
      </defs>
      <g className={s.flame}>
        <path d="M30 4C22 20 14 28 14 42a16 16 0 0032 0C46 28 38 20 30 4z" fill="url(#tv-flame)" />
        <path d="M30 26c-4 8-7 11-7 17a7 7 0 0014 0c0-6-3-9-7-17z" fill="#fffbea" opacity=".9" />
      </g>
      <path d="M6 64h48c-2 8-10 12-24 12S8 72 6 64z" fill="#ab725f" />
    </svg>
  );
}

function Qr({ svg, label, size = 300 }: { svg?: string; label?: string; size?: number }) {
  if (!svg) return null;
  return (
    <div className={s.qrBox} style={{ width: size + 44 }}>
      <div style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />
      {label && <p>{label}</p>}
    </div>
  );
}

function Top({ data, light }: { data: TvData; light?: boolean }) {
  const now = useNow();
  const a = now ? nextAarti(data, now) : null;
  const open = now ? now.getHours() >= 8 && now.getHours() < 21 : false;
  return (
    <div className={s.top} style={{ color: light ? C.ivory : C.ink }}>
      <div className={s.brand}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={light ? "/img/seal-white.png" : "/img/seal-colour.png"} alt="" />
        <div>
          Brampton Triveni Mandir
          <small>and Community Centre</small>
        </div>
      </div>
      {now && (
        <div className={s.clock}>
          <b>{clockText(now)}</b>
          <span className={s.dot} style={{ background: open ? C.leaf : C.terra }} />
          {open ? "Open now" : "Closed"}
          {open && a && !a.tomorrow && <>&nbsp;&nbsp;{a.label} {fmtClock(a.time)}</>}
        </div>
      )}
    </div>
  );
}

function Foot({ light }: { light?: boolean }) {
  return (
    <div className={s.foot} style={{ color: light ? C.ivory : C.ink }}>
      <span>bramptontrivenimandir.com</span>
      <span>{settings.phone}</span>
      <span>{settings.email}</span>
      <span>Instagram @triveni_mandir</span>
      <span>20 Daviselm Drive, Brampton</span>
    </div>
  );
}

function Photo({ src, style, className, dur, w = 1080 }: { src: string; style?: React.CSSProperties; className?: string; dur: number; w?: number }) {
  return (
    <div className={className} style={{ overflow: "hidden", ...style }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.drift} src={img(src, w)} alt="" style={{ ["--dur" as string]: `${dur}s` } as React.CSSProperties} />
    </div>
  );
}

const Up = ({ d = 0, children, style, className }: { d?: number; children: React.ReactNode; style?: React.CSSProperties; className?: string }) => (
  <div className={cx(s.up, className)} style={{ ["--d" as string]: d, ...style } as React.CSSProperties}>
    {children}
  </div>
);

const Title = ({ deva, children, size = 96, d = 0, color }: { deva?: string; children: React.ReactNode; size?: number; d?: number; color?: string }) => (
  <>
    {deva && <Up d={d}><div className={s.deva} style={{ fontSize: 46, color }}>{deva}</div></Up>}
    <Up d={d + 1}><h2 className={s.display} style={{ fontSize: size, marginTop: 6 }}>{children}</h2></Up>
  </>
);

function Steps({ steps, gap = 16 }: { steps: { icon: string; t: string }[]; gap?: number }) {
  return (
    <div>
      {steps.map((x, i) => (
        <Up key={x.t} d={2 + i}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, padding: `${gap}px 0` }}>
            <Icon name={x.icon} size={76} />
            <span style={{ fontSize: 26, fontWeight: 800, color: C.terraDeep, width: 22 }}>{i + 1}</span>
            <span style={{ fontSize: 36, fontWeight: 600, lineHeight: 1.2 }}>{x.t}</span>
          </div>
        </Up>
      ))}
    </div>
  );
}

const Slate = ({ bg, children, style }: { bg: string; children: React.ReactNode; style?: React.CSSProperties }) => (
  <div className={bg} style={{ position: "absolute", inset: 0, ...style }}>{children}</div>
);

const DateBlock = ({ d, size = 120 }: { d: Date; size?: number }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.23, background: C.gold, color: C.night, textAlign: "center", flexShrink: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
    <div style={{ fontSize: size * 0.22, fontWeight: 700, textTransform: "uppercase" }}>{d.toLocaleDateString("en-CA", { month: "short", timeZone: TZ }).replace(".", "")}</div>
    <div className={s.display} style={{ fontSize: size * 0.48 }}>{d.toLocaleDateString("en-CA", { day: "numeric", timeZone: TZ })}</div>
  </div>
);

/* ---------- slides ---------- */

/** The first screen: a big clock, the next aarti and what's on next, readable from the back of the hall. */
function Welcome({ data, dur, events }: { data: TvData; dur: number; events: WhatsOnItem[] }) {
  const now = useNow(10000);
  const [next, setNext] = useState<Next | null>(null);
  const [ts, setTs] = useState(0);
  useEffect(() => {
    const specials = events.filter((e) => e.startsAt).map((e) => ({ title: e.title, startsAt: e.startsAt!, endsAt: e.endsAt }));
    const tick = () => {
      setTs(Date.now());
      setNext(upcoming(specials, data.timers, Date.now()));
    };
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, [events, data.timers]);
  const a = now ? nextAarti(data, now) : null;
  const open = now ? now.getHours() >= 8 && now.getHours() < 21 : false;
  // the next big event with a flyer, unless it's already the "up next" card
  const special = ts ? events.find((e) => e.startsAt && Date.parse(e.endsAt ?? e.startsAt) > ts && e.title !== next?.title) : undefined;
  const sp: Next | null = special ? { title: special.title, start: Date.parse(special.startsAt!), end: Date.parse(special.endsAt ?? special.startsAt!) + 72e5, special: true, now: ts } : null;
  const live = next && next.start <= next.now;

  return (
    <Slate bg={s.night} style={{ background: "radial-gradient(ellipse at 80% 20%, #1b4a63 0%, #0c2433 55%, #071824 100%)" }}>
      <div style={{ position: "absolute", right: 0, top: 0, width: 1000, height: 640 }}>
        <Photo src="/img/approach/back.webp" dur={dur} w={1920} style={{ position: "absolute", inset: 0, opacity: 0.5, WebkitMaskImage: "linear-gradient(90deg,transparent,#000 35%)", maskImage: "linear-gradient(90deg,transparent,#000 35%)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#123a50 0%,rgba(18,58,80,.85) 12%,rgba(12,36,51,0) 45%),linear-gradient(0deg,#0c2433 0%,rgba(12,36,51,0) 40%),linear-gradient(180deg,#0c2433 0%,rgba(12,36,51,0) 30%)" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/approach/mandir.webp" alt="" style={{ position: "absolute", left: 330, top: 130, width: 600, height: 400, objectFit: "contain", filter: "drop-shadow(0 0 60px rgba(243,220,140,.3))" }} />
      </div>
      <div className={s.top} style={{ color: C.ivory }}>
        <div className={s.brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/seal-white.png" alt="" />
          <div>Brampton Triveni Mandir<small>and Community Centre</small></div>
        </div>
      </div>

      {now && (
        <div style={{ position: "absolute", left: 96, top: 170 }}>
          <Up><div className={s.deva} style={{ fontSize: 50 }}>स्वागत है · Welcome</div></Up>
          <Up d={1}><div className={s.display} style={{ fontSize: 230, letterSpacing: "-0.04em", lineHeight: 0.95, marginTop: 10 }}>{clockText(now)}</div></Up>
          <Up d={2}>
            <div style={{ display: "flex", alignItems: "center", gap: 28, marginTop: 18, fontSize: 44 }}>
              <span>{now.toLocaleDateString("en-CA", { weekday: "long", month: "long", day: "numeric" })}</span>
              <span style={{ padding: "8px 26px", borderRadius: 999, background: open ? C.leaf : C.terra, fontSize: 34, fontWeight: 700 }}>
                {open ? "Open now, until 9 pm" : "Closed. Opens at 8 am"}
              </span>
            </div>
          </Up>
        </div>
      )}

      <div style={{ position: "absolute", left: 96, right: 96, bottom: 70, height: 330, display: "grid", gridTemplateColumns: sp ? "1fr 1fr 1.25fr" : "1fr 1.5fr", gap: 30 }}>
        {a && (
          <Up d={3} style={{ height: "100%" }}>
            <div className={s.card} style={{ height: "100%", background: C.gold, color: C.night, padding: "34px 40px", display: "flex", gap: 26 }}>
              <Flame size={130} />
              <div>
                <div style={{ fontSize: 32, fontWeight: 700 }}>{a.tomorrow ? "First aarti tomorrow" : "Next aarti"}</div>
                <div className={s.display} style={{ fontSize: 100, marginTop: 8 }}>{fmtClock(a.time)}</div>
                <div style={{ fontSize: 30, marginTop: 6 }}>{a.label}</div>
                <div style={{ fontSize: 42, fontWeight: 800, marginTop: 10 }}>{a.left}</div>
              </div>
            </div>
          </Up>
        )}
        {next && (
          <Up d={4} style={{ height: "100%" }}>
            <div className={s.card} style={{ height: "100%", background: "rgba(251,247,236,.08)", border: "2px solid rgba(251,247,236,.14)", padding: "34px 40px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 32, fontWeight: 700, color: C.goldSoft }}>
                <Icon name="bell" bg="rgba(230,188,46,.18)" size={60} /> {live ? "Happening now" : "Up next at the mandir"}
              </div>
              <div className={s.display} style={{ fontSize: next.title.length > 18 ? 62 : 76, marginTop: 20 }}>{next.title}</div>
              <div style={{ fontSize: 34, marginTop: 10, color: "rgba(251,247,236,.8)" }}>
                {live ? `Until ${new Date(next.end).toLocaleTimeString("en-CA", { timeZone: TZ, hour: "numeric", minute: "2-digit" }).replace(/\./g, "")}` : whenText(next.start, next.now)}
              </div>
              {!live && <div style={{ display: "inline-block", marginTop: 18, padding: "6px 24px", borderRadius: 999, background: C.gold, color: C.night, fontSize: 36, fontWeight: 800 }}>{countdown(next)}</div>}
            </div>
          </Up>
        )}
        {sp && special && (
          <Up d={5} style={{ height: "100%" }}>
            <div className={s.card} style={{ height: "100%", background: C.ivory, color: C.ink, display: "flex" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(special.image, 640)} alt="" style={{ width: 240, height: "100%", objectFit: "cover", objectPosition: "top" }} />
              <div style={{ padding: "30px 34px", minWidth: 0 }}>
                <div style={{ fontSize: 30, fontWeight: 700, color: C.terraDeep }}>Next special event</div>
                <div className={s.display} style={{ fontSize: special.title.length > 18 ? 50 : 62, marginTop: 12 }}>{special.title}</div>
                <div style={{ fontSize: 30, marginTop: 10 }}>{whenText(sp.start, sp.now)}</div>
                <div style={{ display: "inline-block", marginTop: 16, padding: "6px 22px", borderRadius: 999, background: C.night, color: C.gold, fontSize: 32, fontWeight: 800 }}>{countdown(sp)}</div>
              </div>
            </div>
          </Up>
        )}
      </div>
      <div className={s.rivers} />
    </Slate>
  );
}

function ComingUp({ data, items }: { data: TvData; items: WhatsOnItem[] }) {
  const list = items.slice(0, 8);
  return (
    <Slate bg={s.night}>
      <Top data={data} light />
      <div className={s.body}>
        <Title deva="आगामी कार्यक्रम" size={92}>Coming up at Triveni</Title>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "22px 40px", marginTop: 40 }}>
          {list.map((e, i) => (
            <Up key={e.id ?? e.title} d={2 + i * 0.6}>
              <div style={{ display: "flex", alignItems: "center", gap: 24, background: "rgba(251,247,236,.07)", borderRadius: 30, padding: "16px 24px", border: "1px solid rgba(251,247,236,.1)", height: 140 }}>
                {e.startsAt ? <DateBlock d={new Date(e.startsAt)} size={106} /> : <div style={{ width: 106 }} />}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(e.image, 384)} alt="" style={{ width: 80, height: 106, objectFit: "cover", borderRadius: 14, flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div className={s.display} style={{ fontSize: 40 }}>{e.title}</div>
                  {e.when && <div style={{ fontSize: 26, marginTop: 6, color: "rgba(251,247,236,.75)" }}>{e.when}</div>}
                </div>
              </div>
            </Up>
          ))}
        </div>
      </div>
      <Foot light />
      <div className={s.rivers} />
    </Slate>
  );
}

/** A flyer made for the TV: shown exactly as designed, filling the screen. */
function FullFlyer({ image, w: iw, h: ih, title }: { image: string; w: number; h: number; title: string }) {
  const src = img(image);
  const w = Math.min(1920, (1080 * iw) / ih);
  const h = (w * ih) / iw;
  const full = Math.abs(iw / ih - 16 / 9) < 0.03;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#071824" }}>
      {!full && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={s.flyerBg} src={src} alt="" />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={title} style={{ position: "absolute", width: w, height: h, left: (1920 - w) / 2, top: (1080 - h) / 2, objectFit: "contain" }} />
    </div>
  );
}

/** A flyer from the Events or Classes page: the flyer as designed, with its details and a QR code beside it. */
function SiteFlyer({ it, data, label, qrLabel, link, dated }: { it: WhatsOnItem; data: TvData; label: string; qrLabel: string; link: string; dated?: boolean }) {
  const [ts, setTs] = useState(0);
  useEffect(() => setTs(Date.now()), []);
  if (it.w / it.h >= 1.5) return <FullFlyer image={it.image} w={it.w} h={it.h} title={it.title} />;
  const src = img(it.image);
  const h = 960;
  const w = Math.min(860, (h * it.w) / it.h);
  const start = dated && it.startsAt ? Date.parse(it.startsAt) : null;
  const nx: Next | null = start && ts ? { title: it.title, start, end: Date.parse(it.endsAt ?? it.startsAt!) + (it.endsAt ? 0 : 72e5), special: true, now: ts } : null;
  return (
    <Slate bg={s.night}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.flyerBg} src={src} alt="" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.flyer} src={src} alt={it.title} style={{ width: w, height: h, left: 96, top: 60 }} />
      <div style={{ position: "absolute", left: 96 + w + 90, right: 96, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Up>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            {start && <DateBlock d={new Date(start)} size={130} />}
            <div>
              <span className={s.chip}>{it.tag || label}</span>
              {nx && <div style={{ fontSize: 38, fontWeight: 800, marginTop: 12, color: C.goldSoft }}>{nx.start <= nx.now ? "Happening now" : countdown(nx)}</div>}
            </div>
          </div>
        </Up>
        <Up d={1}><h2 className={s.display} style={{ fontSize: it.title.length > 24 ? 74 : 92, marginTop: 30 }}>{it.title}</h2></Up>
        {it.when && <Up d={2}><p style={{ fontSize: 38, fontWeight: 600, marginTop: 22, color: C.goldSoft, lineHeight: 1.25 }}>{it.when}</p></Up>}
        {it.detail && <Up d={3}><p style={{ fontSize: 30, marginTop: 16, lineHeight: 1.4, color: "rgba(251,247,236,.8)", maxWidth: 780, maxHeight: 170, overflow: "hidden" }}>{it.detail}</p></Up>}
        <Up d={4} style={{ marginTop: 36, display: "flex", alignItems: "center", gap: 30 }}>
          <Qr svg={data.qr[link]} label={qrLabel} size={200} />
          <p style={{ fontSize: 28, lineHeight: 1.4, color: "rgba(251,247,236,.8)" }}>Questions? Ask at reception<br />or call {settings.phone}</p>
        </Up>
      </div>
      <div className={s.rivers} />
    </Slate>
  );
}

function WhatsApp({ data, links, events }: { data: TvData; links: Links; events: WhatsOnItem[] }) {
  const posts = events.slice(0, 3);
  return (
    <Slate bg={s.ivory} style={{ background: "linear-gradient(120deg,#fbf7ec 0%,#fbf7ec 55%,#e4efd3 100%)" }}>
      <Top data={data} />
      <div className={s.body} style={{ right: 620 }}>
        <Up><span className={s.chip} style={{ background: "#25d366", color: "#fff" }}>Never miss a program</span></Up>
        <Title size={92} d={0.5}>Follow our WhatsApp channel</Title>
        <Up d={2}><p style={{ fontSize: 34, marginTop: 14, opacity: 0.8 }}>Program updates, festival dates and live links, right on your phone.</p></Up>
        <div style={{ display: "flex", alignItems: "center", gap: 50, marginTop: 30 }}>
          <Up d={2}><Qr svg={data.qr[links.whatsapp]} label="Scan to follow" size={300} /></Up>
          <Steps gap={8} steps={[{ icon: "camera", t: "Open your camera" }, { icon: "qr", t: "Point at the code" }, { icon: "tap", t: "Tap the link" }, { icon: "bell", t: "Press Follow" }]} />
        </div>
      </div>
      <Up d={1} style={{ position: "absolute", right: 110, top: 130 }}>
        <div className={s.phone}>
          <div style={{ background: "#efe7dc" }}>
            <div style={{ background: "#075e54", color: "#fff", padding: "64px 22px 18px", display: "flex", alignItems: "center", gap: 14 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/seal-white.png" alt="" style={{ width: 54, height: 54, borderRadius: "50%", background: C.night }} />
              <div style={{ lineHeight: 1.15 }}>
                <div style={{ fontSize: 22, fontWeight: 700 }}>Brampton Triveni Mandir</div>
                <div style={{ fontSize: 16, opacity: 0.8 }}>Channel</div>
              </div>
              <span style={{ marginLeft: "auto", background: "#25d366", color: "#073b33", fontWeight: 800, fontSize: 16, padding: "6px 14px", borderRadius: 999 }}>Follow</span>
            </div>
            <div style={{ padding: 16, display: "grid", gap: 14 }}>
              {posts.map((p, i) => (
                <div key={p.title} className={s.post} style={{ ["--d" as string]: i, background: "#fff", borderRadius: 18, padding: 8, boxShadow: "0 2px 4px rgba(0,0,0,.08)" } as React.CSSProperties}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(p.image, 640)} alt="" style={{ width: "100%", height: 150, objectFit: "cover", objectPosition: "top", borderRadius: 12, display: "block" }} />
                  <div style={{ padding: "8px 8px 4px", fontSize: 18, lineHeight: 1.3, color: "#111" }}>
                    <b>{p.title}</b>
                    {p.when && <><br />{p.when}</>}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "0 8px", fontSize: 14, color: "#667" }}>
                    <span>🙏 ❤️ {120 - i * 23}</span>
                    <span>{["9:12 am", "Yesterday", "Tuesday"][i]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Up>
      <div className={s.rivers} />
    </Slate>
  );
}

function Classes({ data, links, items }: { data: TvData; links: Links; items: WhatsOnItem[] }) {
  const list = items.slice(0, 10);
  return (
    <Slate bg={s.ivory}>
      <Top data={data} />
      <div className={s.body} style={{ right: 500 }}>
        <Title deva="त्रिवेणी विद्या" size={88}>Classes for every age</Title>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: "22px 20px", marginTop: 30 }}>
          {list.map((c, i) => (
            <Up key={c.id ?? c.title} d={2 + i * 0.35}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(c.image, 384)} alt="" style={{ width: "100%", height: 250, objectFit: "cover", objectPosition: "top", borderRadius: 20, display: "block", boxShadow: "0 20px 40px -24px rgba(12,36,51,.6)" }} />
              <div className={s.display} style={{ fontSize: 26, marginTop: 10, lineHeight: 1.1 }}>{c.title}</div>
              {c.when && <div style={{ fontSize: 19, color: C.terraDeep, fontWeight: 600, marginTop: 2, lineHeight: 1.2 }}>{c.when}</div>}
            </Up>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", right: 96, top: 250, width: 360 }}>
        <Up d={3}><Qr svg={data.qr[links.classForm]} label="Scan to register" size={316} /></Up>
        <Up d={4}><p style={{ fontSize: 30, marginTop: 26, lineHeight: 1.35 }}>Questions? Ask at reception or call {settings.phone}.</p></Up>
      </div>
      <div className={s.rivers} />
    </Slate>
  );
}

function Music({ data, links, dur }: { data: TvData; links: Links; dur: number }) {
  const three = [
    { t: "Singing and Harmonium", src: "/img/tv/music-singing.webp", size: 360 },
    { t: "Saraswati Mandali", src: "/img/tv/music-mandali.webp", size: 420 },
    { t: "Dholak and Tabla", src: "/img/tv/music-tabla.webp", size: 360 },
  ];
  return (
    <Slate bg={s.ivory} style={{ background: `linear-gradient(180deg,${C.ivory} 0%,${C.ivory} 64%,${C.gold} 64%)` }}>
      <Top data={data} />
      <div className={s.body}>
        <Title deva="त्रिवेणी विद्यापीठ" size={100}>Music classes</Title>
        <div style={{ display: "flex", gap: 56, marginTop: 30, alignItems: "flex-end" }}>
          {three.map((x, i) => (
            <Up key={x.t} d={2 + i} style={{ textAlign: "center", width: 420 }}>
              <Photo src={x.src} dur={dur} w={640} className={s.circle} style={{ width: x.size, height: x.size, margin: "0 auto" }} />
              <div className={s.display} style={{ fontSize: 42, marginTop: 18, color: C.night }}>{x.t}</div>
            </Up>
          ))}
          <Up d={5} style={{ marginLeft: "auto" }}><Qr svg={data.qr[links.musicForm]} label="Scan to register" size={250} /></Up>
        </div>
      </div>
      <div className={s.rivers} />
    </Slate>
  );
}

function Dance({ data, dur, items }: { data: TvData; dur: number; items: WhatsOnItem[] }) {
  const kathak = items.find((c) => /kathak/i.test(c.title));
  const cols = [
    { t: "Bollywood", src: "/img/tv/dance-bollywood.webp", rows: ["Ages 5 to 9: Wednesdays, 6 to 7 pm", "Ages 10 to 16: Wednesdays, 7 to 8 pm", "Ladies: Wednesdays, 8 to 9 pm", "New students join the first Wednesday of each month"] },
    { t: "Kathak", src: "/img/tv/dance-kathak.webp", rows: kathak?.when ? [kathak.when, "Minimum age 5", "New students join the first Sunday of each month"] : ["Juniors: Sundays, 3:30 to 4:15 pm", "Seniors: Sundays, 4:15 to 5 pm", "New students join the first Sunday of each month"] },
    { t: "Bharatanatyam", src: "/img/tv/dance-bharatanatyam.webp", rows: ["Current students: Thursdays, 5 to 8 pm", "New students: Fridays, 5:30 to 6:30 pm", "Minimum age 5"] },
  ];
  return (
    <Slate bg={s.sand}>
      <Top data={data} />
      <div className={s.body}>
        <Title deva="नृत्य" size={92}>Dance classes</Title>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 44, marginTop: 30 }}>
          {cols.map((c, i) => (
            <Up key={c.t} d={2 + i} style={{ display: "flex", gap: 26 }}>
              <Photo src={c.src} dur={dur} w={640} className={s.arch} style={{ width: 230, height: 560, flexShrink: 0 }} />
              <div style={{ paddingTop: 140 }}>
                <div className={s.display} style={{ fontSize: 48 }}>{c.t}</div>
                {c.rows.map((r) => <p key={r} style={{ fontSize: 26, lineHeight: 1.3, marginTop: 12 }}>{r}</p>)}
              </div>
            </Up>
          ))}
        </div>
      </div>
      <Foot />
      <div className={s.rivers} />
    </Slate>
  );
}

function Yoga({ data, dur }: { data: TvData; dur: number }) {
  return (
    <Slate bg={s.ivory}>
      <Top data={data} />
      <div className={s.body} style={{ right: 900 }}>
        <Title deva="योग" size={104}>Yoga on Saturday mornings</Title>
        <div style={{ display: "grid", gap: 22, marginTop: 36 }}>
          <Up d={2}>
            <div className={s.card} style={{ background: C.sand, padding: "26px 32px", display: "flex", gap: 24, alignItems: "center" }}>
              <Icon name="people" bg={C.leaf} fg={C.ivory} />
              <div><div className={s.display} style={{ fontSize: 46 }}>Yoga for adults</div><div style={{ fontSize: 32, marginTop: 4 }}>Saturdays, 8:45 to 9:45 am</div><div style={{ fontSize: 26, color: C.terraDeep, fontWeight: 700 }}>Seniors 60+ join free</div></div>
            </div>
          </Up>
          <Up d={3}>
            <div className={s.card} style={{ background: C.sand, padding: "26px 32px", display: "flex", gap: 24, alignItems: "center" }}>
              <Icon name="heart" bg={C.ganga} fg={C.ivory} />
              <div><div className={s.display} style={{ fontSize: 46 }}>Yoga for kids</div><div style={{ fontSize: 32, marginTop: 4 }}>Saturdays, 10 to 11 am</div></div>
            </div>
          </Up>
          <Up d={4}><div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 34, fontWeight: 600 }}><Icon name="mat" size={64} /> Bring a yoga mat</div></Up>
        </div>
      </div>
      <Up d={1} style={{ position: "absolute", left: 1060, top: 190, width: 680, height: 510 }}><Photo src="/img/tv/yoga-kids.webp" dur={dur} className={s.card} style={{ width: "100%", height: "100%" }} /></Up>
      <Up d={2} style={{ position: "absolute", right: 60, top: 470, width: 280, height: 560 }}><Photo src="/img/tv/yoga-adults.webp" dur={dur} className={s.card} style={{ width: "100%", height: "100%", border: `10px solid ${C.ivory}` }} /></Up>
      <div className={s.rivers} />
    </Slate>
  );
}

function Steam({ data, links }: { data: TvData; links: Links }) {
  const topics = [{ icon: "robot", t: "Robotics" }, { icon: "code", t: "Coding basics" }, { icon: "chip", t: "Python" }, { icon: "brain", t: "AI and machine learning" }];
  return (
    <Slate bg={s.night} style={{ background: "radial-gradient(ellipse at 85% 30%,#174a63 0%,#0c2433 55%)" }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: 0.14 }} aria-hidden>
        {Array.from({ length: 14 }).map((_, i) => (
          <g key={i}>
            <path d={`M${1100 + i * 60} 0 v${200 + (i % 4) * 90} h${(i % 2 ? 1 : -1) * 80} v900`} stroke={C.gold} strokeWidth="3" fill="none" />
            <circle cx={1100 + i * 60 + (i % 2 ? 80 : -80)} cy={200 + (i % 4) * 90} r="8" fill={C.gold} />
          </g>
        ))}
      </svg>
      <Top data={data} light />
      <div className={s.body} style={{ right: 560 }}>
        <Up><span className={s.chip}>Ages 7 to 14</span></Up>
        <Title size={110} d={0.5}>STEAM class</Title>
        <Up d={2}><p style={{ fontSize: 36, marginTop: 10, color: C.goldSoft }}>Offered by Inspirely STEAM Education</p></Up>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginTop: 44 }}>
          {topics.map((x, i) => (
            <Up key={x.t} d={3 + i * 0.5}>
              <div style={{ display: "flex", alignItems: "center", gap: 22, background: "rgba(251,247,236,.08)", borderRadius: 28, padding: "22px 26px" }}>
                <Icon name={x.icon} bg={C.gold} fg={C.night} />
                <span className={s.display} style={{ fontSize: 40 }}>{x.t}</span>
              </div>
            </Up>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", right: 110, top: 300 }}>
        <Up d={3}><Qr svg={data.qr[links.steam]} label="Register online" size={360} /></Up>
      </div>
      <div className={s.rivers} />
    </Slate>
  );
}

function Baal({ data, dur, link }: { data: TvData; dur: number; link: string }) {
  const learn = ["All Hindu Devtas and Devis", "Bhagwat Gita and Ramayan", "50+ Sanskrit shlokas", "The sacred books: Vedas, Gita, Puranas, Upanishads and Mahabharata", "Morals and values from Satya Sanaatan Dharma", "Beautiful katha and stories about Bhagwan"];
  return (
    <Slate bg={s.ivory}>
      <Photo src="/img/tv/baal-shiksha.webp" dur={dur} w={1920} style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 760 }} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 760, background: "linear-gradient(90deg,rgba(251,247,236,0) 70%,#fbf7ec)" }} />
      <div style={{ position: "absolute", left: 840, right: 96, top: 70, bottom: 60 }}>
        <Title deva="बाल शिक्षा" size={96}>Baal Shiksha</Title>
        <Up d={2}><p style={{ fontSize: 32, marginTop: 10 }}>A five-year program for children, taught by professionals. By the end, students will know:</p></Up>
        <ul style={{ listStyle: "none", padding: 0, margin: "22px 0 0" }}>
          {learn.map((l, i) => (
            <Up key={l} d={3 + i * 0.4}>
              <li style={{ display: "flex", gap: 18, alignItems: "baseline", fontSize: 30, lineHeight: 1.3, padding: "7px 0" }}>
                <span style={{ width: 16, height: 16, borderRadius: "50%", background: [C.ganga, C.leaf, C.gold][i % 3], flexShrink: 0, transform: "translateY(-3px)" }} />
                {l}
              </li>
            </Up>
          ))}
        </ul>
        <Up d={6} style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 20 }}>
          <Qr svg={data.qr[link]} label="Register" size={160} />
          <p style={{ fontSize: 28 }}>Ask at reception about<br />the next intake.</p>
        </Up>
      </div>
      <div className={s.rivers} />
    </Slate>
  );
}

function Sundarkand({ data, links }: { data: TvData; links: Links }) {
  const series = data.timers.series.find((x) => /sundar/i.test(x.title)) ?? data.timers.series[0];
  const t = today();
  const dates = (series?.dates ?? []).filter((d) => d.slice(0, 4) === t.slice(0, 4) || d >= t).sort().slice(0, 12);
  const nextDate = dates.find((d) => d >= t);
  return (
    <Slate bg={s.night} style={{ background: "linear-gradient(120deg,#4a1d14 0%,#7e3520 45%,#b65a28 100%)" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img("/img/sundarkand-hanuman.webp", 1080)} alt="" style={{ position: "absolute", right: 0, top: 0, width: 760, height: 1080, objectFit: "cover", WebkitMaskImage: "linear-gradient(90deg,transparent,#000 35%)", maskImage: "linear-gradient(90deg,transparent,#000 35%)", opacity: 0.95 }} />
      <Top data={data} light />
      <div className={s.body} style={{ right: 820, color: C.ivory }}>
        <Title deva="सुंदरकांड पाठ" size={104} color={C.goldSoft}>Sundarkand Path</Title>
        <Up d={2}><p style={{ fontSize: 36, marginTop: 8 }}>{series ? `${t.slice(0, 4)} schedule, ${fmtRange(series.start, series.end)}` : "Once a month"}</p></Up>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 12, marginTop: 28 }}>
          {dates.map((d, i) => {
            const dt = new Date(`${d}T12:00:00`);
            const past = d < t;
            const isNext = d === nextDate;
            return (
              <Up key={d} d={2.5 + i * 0.15}>
                <div style={{ borderRadius: 22, padding: "14px 0", textAlign: "center", background: isNext ? C.gold : "rgba(251,247,236,.1)", color: isNext ? C.night : C.ivory, opacity: past ? 0.35 : 1, border: isNext ? "none" : "1px solid rgba(251,247,236,.18)" }}>
                  <div style={{ fontSize: 22, fontWeight: 700, textTransform: "uppercase" }}>{dt.toLocaleDateString("en-CA", { month: "short" }).replace(".", "")}</div>
                  <div className={s.display} style={{ fontSize: 50 }}>{dt.getDate()}</div>
                  <div style={{ fontSize: 17, fontWeight: 600 }}>{isNext ? "Next" : dt.toLocaleDateString("en-CA", { weekday: "short" }).replace(".", "")}</div>
                </div>
              </Up>
            );
          })}
        </div>
        <Up d={4}><p style={{ fontSize: 30, marginTop: 30, fontWeight: 600, color: C.goldSoft }}>Read along: scan for the path in your language</p></Up>
        <div style={{ display: "flex", gap: 24, marginTop: 14 }}>
          <Up d={4.5}><Qr svg={data.qr[links.sundarkandEn]} label="English" size={150} /></Up>
          <Up d={5}><Qr svg={data.qr[links.sundarkandHi]} label="हिंदी" size={150} /></Up>
          <Up d={5.5}><Qr svg={data.qr[links.sundarkandGu]} label="ગુજરાતી" size={150} /></Up>
        </div>
      </div>
      <div className={s.rivers} />
    </Slate>
  );
}

function Unite({ data, dur }: { data: TvData; dur: number }) {
  const pillars = [
    { en: "Puja", hi: "पूजा", src: "/img/p/services-puja-photo.webp" },
    { en: "Kirtan", hi: "कीर्तन", src: "/img/p/opening-hall-kirtan.webp" },
    { en: "Pravachan", hi: "प्रवचन", src: "/img/p/weekly-sunday-satsang-photo-1.webp" },
    { en: "Sewa", hi: "सेवा", src: "/img/p/community-annadaanam.webp" },
  ];
  return (
    <Slate bg={s.ivory}>
      <Top data={data} />
      <div className={s.body}>
        <Up><h2 className={s.display} style={{ fontSize: 92 }}>Together we unite through</h2></Up>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 40, marginTop: 50 }}>
          {pillars.map((p, i) => (
            <Up key={p.en} d={1 + i}>
              <Photo src={p.src} dur={dur} className={s.arch} style={{ height: 520 }} />
              <div style={{ textAlign: "center", marginTop: 22 }}>
                <div className={s.display} style={{ fontSize: 56 }}>{p.en}</div>
                <div className={s.deva} style={{ fontSize: 40, marginTop: 4 }}>{p.hi}</div>
              </div>
            </Up>
          ))}
        </div>
      </div>
      <div className={s.rivers} />
    </Slate>
  );
}

function Week({ data }: { data: TvData }) {
  const rows = [
    ...data.timers.weekly.filter((w) => w.on).sort((a, b) => a.dow - b.dow || a.start.localeCompare(b.start)).map((w) => ({ day: DAYS[w.dow], title: w.title, time: fmtRange(w.start, w.end) })),
    { day: "Every full moon", title: "Purnima program", time: "6:30 to 7:45 pm" },
    ...data.timers.series.map((x) => ({ day: "Once a month", title: x.title, time: fmtRange(x.start, x.end) })),
  ];
  return (
    <Slate bg={s.sand}>
      <Top data={data} />
      <div className={s.body} style={{ display: "grid", gridTemplateColumns: "600px 1fr", gap: 70 }}>
        <Up>
          <div className={cx(s.card, s.night)} style={{ padding: "44px 50px", height: 790 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <Flame size={100} />
              <div>
                <h2 className={s.display} style={{ fontSize: 50 }}>Open every day</h2>
                <p style={{ fontSize: 38, marginTop: 4, color: C.goldSoft, fontWeight: 600 }}>8 am to 9 pm</p>
              </div>
            </div>
            <p style={{ fontSize: 30, marginTop: 44, opacity: 0.75 }}>Daily aarti</p>
            {data.timers.aarti.map((a) => (
              <div key={a.time} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: "1px solid rgba(251,247,236,.15)", padding: "18px 0" }}>
                <span style={{ fontSize: 32 }}>{a.label}</span>
                <span className={s.display} style={{ fontSize: 56 }}>{fmtClock(a.time)}</span>
              </div>
            ))}
          </div>
        </Up>
        <div>
          <Title deva="साप्ताहिक कार्यक्रम" size={84} d={1}>Every week at the mandir</Title>
          <div style={{ marginTop: 26 }}>
            {rows.map((r, i) => (
              <Up key={r.title} d={3 + i * 0.5}>
                <div style={{ display: "grid", gridTemplateColumns: "270px 1fr auto", alignItems: "baseline", gap: 30, padding: "15px 0", borderTop: "2px solid rgba(59,42,34,.12)" }}>
                  <span style={{ fontSize: 30, fontWeight: 700, color: C.terraDeep }}>{r.day}</span>
                  <span className={s.display} style={{ fontSize: 46 }}>{r.title}</span>
                  <span style={{ fontSize: 32, fontWeight: 600 }}>{r.time}</span>
                </div>
              </Up>
            ))}
          </div>
          <Up d={8}><p style={{ fontSize: 30, marginTop: 18, opacity: 0.8 }}>Everyone is welcome. Each program ends with aarti and bhojan together.</p></Up>
        </div>
      </div>
      <div className={s.rivers} />
    </Slate>
  );
}

/** One service on its own screen: a big photo on one side, what it is and who to ask on the other. */
function Service({ dur, photo, deva, title, lines, icon, flip }: { dur: number; photo: string; deva: string; title: string; lines: string[]; icon: string; flip?: boolean }) {
  const side: React.CSSProperties = flip ? { right: 0 } : { left: 0 };
  return (
    <Slate bg={s.ivory}>
      <Photo src={photo} dur={dur} w={1920} style={{ position: "absolute", top: 0, bottom: 0, width: 860, ...side }} />
      <div style={{ position: "absolute", top: 0, bottom: 0, width: 860, ...side, background: `linear-gradient(${flip ? 270 : 90}deg,rgba(251,247,236,0) 72%,${C.ivory})` }} />
      <div style={{ position: "absolute", top: 0, bottom: 0, left: flip ? 96 : 960, right: flip ? 960 : 96, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Up>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/seal-colour.png" alt="" style={{ width: 90, height: 90, marginBottom: 30 }} />
        </Up>
        <Title deva={deva} size={title.length > 22 ? 84 : 100}>{title}</Title>
        {lines.map((l, i) => <Up key={l} d={2 + i}><p style={{ fontSize: 38, lineHeight: 1.35, marginTop: 18, opacity: 0.88 }}>{l}</p></Up>)}
        <Up d={5}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 44, fontSize: 40, fontWeight: 700 }}>
            <Icon name={icon} size={70} /> {settings.phone}
          </div>
          <p style={{ fontSize: 32, marginTop: 14, opacity: 0.8 }}>{settings.email}</p>
        </Up>
      </div>
      <div className={s.rivers} />
    </Slate>
  );
}

function Astrology({ data }: { data: TvData }) {
  const rashi = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुम्भ", "मीन"];
  return (
    <Slate bg={s.night} style={{ background: "radial-gradient(ellipse at 72% 50%,#1d4d66 0%,#0c2433 60%)" }}>
      <Top data={data} light />
      <div style={{ position: "absolute", right: 130, top: 170, width: 820, height: 820 }}>
        <svg viewBox="-410 -410 820 820" width="820" height="820" style={{ position: "absolute", inset: 0 }} aria-hidden>
          <g className={s.spin}>
            <circle r="400" fill="none" stroke={C.gold} strokeWidth="3" opacity=".8" />
            <circle r="300" fill="none" stroke={C.gold} strokeWidth="2" opacity=".5" />
            <circle r="220" fill="rgba(230,188,46,.06)" stroke={C.gold} strokeWidth="2" opacity=".6" />
            {rashi.map((r, i) => {
              const a = (i * 30 * Math.PI) / 180;
              const m = ((i * 30 + 15) * Math.PI) / 180;
              return (
                <g key={r}>
                  <line x1={Math.cos(a) * 220} y1={Math.sin(a) * 220} x2={Math.cos(a) * 400} y2={Math.sin(a) * 400} stroke={C.gold} strokeWidth="2" opacity=".5" />
                  <circle cx={Math.cos(m) * 260} cy={Math.sin(m) * 260} r="6" fill={C.gold} />
                </g>
              );
            })}
          </g>
          {rashi.map((r, i) => {
            const m = ((i * 30 + 15 - 90) * Math.PI) / 180;
            return <text key={r} x={Math.cos(m) * 350} y={Math.sin(m) * 350} fill={C.goldSoft} fontSize="38" textAnchor="middle" dominantBaseline="middle" fontFamily="Rozha One, serif">{r}</text>;
          })}
        </svg>
        <div className={s.circle} style={{ position: "absolute", left: 230, top: 230, width: 360, height: 360, borderColor: C.gold }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img("/img/p/leaders-dr-yudhishthir-dhanrajh.webp", 640)} alt="Dr. Yudhishthir Dhanrajh" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </div>
      <div className={s.body} style={{ right: 1000 }}>
        <Title deva="ज्योतिष" size={108} color={C.goldSoft}>Astrology</Title>
        <Up d={2}><p style={{ fontSize: 40, lineHeight: 1.35, marginTop: 20, color: "rgba(251,247,236,.88)" }}>Receive valuable insights about your life by having your birth chart read by Dr. Yudhishthir Dhanrajh.</p></Up>
        <Up d={3}>
          <div style={{ marginTop: 50, display: "inline-block", background: C.gold, color: C.night, borderRadius: 30, padding: "24px 36px" }}>
            <div style={{ fontSize: 30, fontWeight: 700 }}>Call to book a session</div>
            <div className={s.display} style={{ fontSize: 76, marginTop: 4 }}>{settings.phone}</div>
          </div>
        </Up>
      </div>
      <div className={s.rivers} />
    </Slate>
  );
}

function Halls({ data, links, dur }: { data: TvData; links: Links; dur: number }) {
  return (
    <Slate bg={s.ivory}>
      <Photo src="/img/p/halls-hall-kailash-photo-1.webp" dur={dur} w={1920} style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 880 }} />
      <Photo src="/img/p/halls-hall-vaikunth-photo-1.webp" dur={dur} style={{ position: "absolute", left: 600, top: 560, width: 420, height: 380, borderRadius: 36, border: `12px solid ${C.ivory}` }} />
      <div style={{ position: "absolute", left: 1090, right: 96, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Title deva="कैलाश और वैकुंठ" size={92}>Two beautiful halls for your celebration</Title>
        <Up d={2}><p style={{ fontSize: 34, lineHeight: 1.4, marginTop: 24 }}>Weddings, receptions, birthdays, baby showers, anniversaries and community dinners.</p></Up>
        <div style={{ display: "flex", alignItems: "center", gap: 40, marginTop: 40 }}>
          <Up d={3}><Qr svg={data.qr[links.hallForm]} label="Booking form" size={230} /></Up>
          <Up d={4}><p style={{ fontSize: 32, lineHeight: 1.4, fontWeight: 600 }}>Or call {settings.phone}<br />{settings.email}</p></Up>
        </div>
      </div>
      <div className={s.rivers} />
    </Slate>
  );
}

function Volunteer({ data, links, dur }: { data: TvData; links: Links; dur: number }) {
  const photos = [
    { src: "/img/tv/volunteer-3.webp", style: { left: 0, top: 0, width: 470, height: 330, transform: "rotate(-3deg)" } },
    { src: "/img/tv/volunteer-4.webp", style: { left: 420, top: 60, width: 440, height: 330, transform: "rotate(2.5deg)" } },
    { src: "/img/tv/volunteer-1.webp", style: { left: 20, top: 390, width: 460, height: 320, transform: "rotate(2deg)" } },
    { src: "/img/tv/volunteer-2.webp", style: { left: 440, top: 440, width: 420, height: 310, transform: "rotate(-2deg)" } },
  ];
  return (
    <Slate bg={s.gold} style={{ color: C.night }}>
      <Top data={data} />
      <div className={s.body} style={{ right: 960 }}>
        <Title deva="सेवा" size={96} color={C.terraDeep}>Volunteer your time</Title>
        <Up d={2}><p style={{ fontSize: 30, marginTop: 8 }}>Meet friends, complete your 40 hours of service and perform sewa.</p></Up>
        <div style={{ marginTop: 8 }}>
          <Steps gap={7} steps={[{ icon: "form", t: "Sign up once on the form" }, { icon: "bell", t: "Follow the volunteer channel" }, { icon: "wave", t: "Check in at reception" }, { icon: "book", t: "Sign in and out in the log book" }]} />
        </div>
        <div style={{ display: "flex", gap: 24, marginTop: 14, alignItems: "flex-end" }}>
          <Up d={6}><Qr svg={data.qr[links.volunteerForm]} label="Sign up" size={140} /></Up>
          <Up d={6.5}><Qr svg={data.qr[links.volunteerChannel]} label="Channel" size={140} /></Up>
          <Up d={7}><p style={{ fontSize: 24, fontWeight: 600, paddingBottom: 8 }}>{settings.volunteerEmail}</p></Up>
        </div>
      </div>
      <div style={{ position: "absolute", right: 96, top: 210, width: 860, height: 760 }}>
        {photos.map((p, i) => (
          <Up key={p.src} d={1 + i * 0.6} style={{ position: "absolute", ...p.style }}>
            <Photo src={p.src} dur={dur} style={{ width: "100%", height: "100%", border: `10px solid ${C.ivory}`, borderRadius: 18, boxShadow: "0 30px 60px -30px rgba(12,36,51,.6)" }} />
          </Up>
        ))}
      </div>
    </Slate>
  );
}

function Website({ data, links }: { data: TvData; links: Links }) {
  const feats = [{ icon: "calendar", t: "Events and festival dates" }, { icon: "book", t: "Classes and registration" }, { icon: "hall", t: "Hall bookings" }, { icon: "play", t: "Live streams of programs" }];
  return (
    <Slate bg={s.night} style={{ background: "radial-gradient(ellipse at 80% 50%, #1b4a63 0%, #0c2433 60%)" }}>
      <Top data={data} light />
      <div className={s.body} style={{ right: 1010 }}>
        <Up><span className={s.chip}>Our new website</span></Up>
        <Title size={92} d={0.5}>The whole mandir in your pocket</Title>
        <div style={{ marginTop: 28, display: "grid", gap: 14 }}>
          {feats.map((f, i) => (
            <Up key={f.t} d={2 + i * 0.5}><div style={{ display: "flex", alignItems: "center", gap: 22, fontSize: 34, fontWeight: 600 }}><Icon name={f.icon} bg="rgba(230,188,46,.16)" size={66} /> {f.t}</div></Up>
          ))}
        </div>
        <Up d={5}><p className={s.display} style={{ fontSize: 44, marginTop: 30, color: C.goldSoft }}>bramptontrivenimandir.com</p></Up>
        <Up d={5.5}><p style={{ fontSize: 30, marginTop: 6, opacity: 0.8 }}>Instagram @triveni_mandir</p></Up>
      </div>
      <div style={{ position: "absolute", left: 960, top: 330 }}>
        <Up d={3}><Qr svg={data.qr[links.site]} label="Scan to visit" size={330} /></Up>
      </div>
      <Up d={1} style={{ position: "absolute", right: 110, top: 150 }}>
        <div className={s.phone} style={{ width: 400, height: 830 }}>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/tv/site-phone.webp" alt="" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
          </div>
        </div>
      </Up>
      <div className={s.rivers} />
    </Slate>
  );
}

function Place({ dur }: { dur: number }) {
  const photos = ["/img/tv/place-1.webp", "/img/p/strip-row-1-photo-2.webp", "/img/tv/place-2.webp", "/img/p/strip-row-1-photo-4.webp", "/img/tv/place-3.webp", "/img/p/strip-row-2-photo-1.webp", "/img/tv/place-4.webp", "/img/p/strip-row-1-photo-6.webp", "/img/p/strip-row-2-photo-3.webp"];
  return (
    <div style={{ position: "absolute", inset: 0, background: C.night }}>
      <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gridTemplateRows: "repeat(3,1fr)", gap: 8 }}>
        {photos.map((p) => <Photo key={p} src={p} dur={dur} style={{ opacity: 0.85 }} />)}
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(12,36,51,.9) 0%, rgba(12,36,51,.55) 45%, rgba(12,36,51,.2) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", color: C.ivory }}>
        <Up>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/seal-white.png" alt="" style={{ width: 130, height: 130 }} />
        </Up>
        <Up d={1}><h2 className={s.display} style={{ fontSize: 132, marginTop: 24 }}>There is a place<br />for you at Triveni</h2></Up>
        <Up d={2}><p className={s.deva} style={{ fontSize: 56, marginTop: 24, color: C.goldSoft }}>हर हर महादेव</p></Up>
      </div>
      <div className={s.rivers} />
    </div>
  );
}

/* ---------- the show ---------- */

export default function TvShow({ initial, links }: { initial: TvData; links: Links }) {
  const [data, setData] = useState<TvData>(initial);
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [scale, setScale] = useState(1);
  const [lite, setLite] = useState(false);
  const [paused, setPaused] = useState(false);
  const [base, setBase] = useState<number | null>(null);
  const [tick, setTick] = useState(0); // re-checks past events every few minutes
  const bar = useRef<HTMLDivElement>(null);

  // settings from the address: ?sec=15 per slide, ?lite=1 for slow TVs, ?slide=3 to start on a slide, ?pause to hold
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    if (p.get("lite") === "1") setLite(true);
    const sec = Number(p.get("sec"));
    if (sec >= 4) setBase(sec);
    const start = Number(p.get("slide"));
    if (start > 0) setI(start - 1);
    if (p.has("pause")) setPaused(true);
  }, []);

  // fit the 1920x1080 stage to whatever the TV reports
  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / 1920, window.innerHeight / 1080));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // keep working offline: a saved copy of the slides, and the worker keeps the page and pictures
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || "null") as TvData | null;
      const use = saved && saved.config && saved.at > initial.at ? saved : initial;
      if (use !== initial) setData(use);
      localStorage.setItem(STORE, JSON.stringify(use));
    } catch {}
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/tv-sw.js", { scope: "/tv" }).catch(() => {});
    const refresh = async () => {
      try {
        const r = await fetch("/tv/data", { cache: "no-store" });
        if (!r.ok) return;
        const d = (await r.json()) as TvData;
        setData(d);
        try { localStorage.setItem(STORE, JSON.stringify(d)); } catch {}
      } catch {}
    };
    const poll = setInterval(refresh, 5 * 60 * 1000);
    const t = setInterval(() => setTick((n) => n + 1), 5 * 60 * 1000);
    // pick up website updates once a night
    const night = setInterval(() => {
      const n = torontoNow();
      if (n.getHours() === 3 && n.getMinutes() < 10 && navigator.onLine) location.reload();
    }, 9 * 60 * 1000);
    // keep the screen awake where the browser allows it
    const lock = () => (navigator as Navigator & { wakeLock?: { request: (t: string) => Promise<unknown> } }).wakeLock?.request("screen").catch(() => {});
    lock();
    document.addEventListener("visibilitychange", lock);
    return () => {
      clearInterval(poll);
      clearInterval(t);
      clearInterval(night);
      document.removeEventListener("visibilitychange", lock);
    };
  }, [initial]);

  const slides = useMemo<Slide[]>(() => {
    void tick;
    const cfg = data.config;
    const sec = base ?? cfg.seconds;
    const on = (id: TvBuiltin) => !cfg.off.includes(id);
    const events = current(data.events);
    const notices = current(data.notices);
    const classes = data.classes;
    const one = (id: TvBuiltin, node: (d: number) => React.ReactNode, ok = true, key: string = id): Slide[] => (on(id) && ok ? [{ key, dur: sec, node, images: [] }] : []);
    const many = (id: TvBuiltin, list: WhatsOnItem[], make: (it: WhatsOnItem) => React.ReactNode): Slide[] =>
      on(id) ? list.map((it) => ({ key: `${id}-${it.id ?? it.title}`, dur: sec + 3, images: [img(it.image)], node: () => make(it) })) : [];
    const tvFlyers: Slide[] = cfg.flyers
      .filter((f: TvFlyer) => flyerLive(f, today()))
      .map((f) => ({ key: `tv-${f.id}`, dur: sec + 3, images: [img(f.image)], node: () => <FullFlyer image={f.image} w={f.w} h={f.h} title={f.title} /> }));
    const baal = classes.find((c) => /baal|shiksha/i.test(c.title));
    const dated = [...events, ...notices];

    const out: Slide[] = [
      ...one("welcome", (d) => <Welcome data={data} dur={d} events={dated} />),
      ...one("coming", () => <ComingUp data={data} items={events} />, events.length > 0),
      ...many("eventFlyers", events, (it) => <SiteFlyer it={it} data={data} label="Coming up" qrLabel="Scan for details" link={linkFor(it, "/events")} dated />),
      ...tvFlyers,
      ...many("eventFlyers", notices, (it) => <SiteFlyer it={it} data={data} label="Notice" qrLabel="Scan for details" link={linkFor(it, "/events")} />),
      ...one("whatsapp", () => <WhatsApp data={data} links={links} events={events} />),
      ...one("classes", () => <Classes data={data} links={links} items={classes} />, classes.length > 0),
      ...many("classFlyers", classes, (it) => <SiteFlyer it={it} data={data} label="Class" qrLabel="Scan to register" link={linkFor(it, "/learn")} />),
      ...one("music", (d) => <Music data={data} links={links} dur={d} />),
      ...one("dance", (d) => <Dance data={data} dur={d} items={classes} />),
      ...one("yoga", (d) => <Yoga data={data} dur={d} />),
      ...one("steam", () => <Steam data={data} links={links} />),
      ...one("baal", (d) => <Baal data={data} dur={d} link={baal ? linkFor(baal, "/learn") : links.classForm} />),
      ...one("welcome", (d) => <Welcome data={data} dur={d} events={dated} />, true, "welcome-2"),
      ...one("sundarkand", () => <Sundarkand data={data} links={links} />, data.timers.series.length > 0),
      ...one("week", () => <Week data={data} />),
      ...one("unite", (d) => <Unite data={data} dur={d} />),
      ...one("marriage", (d) => <Service dur={d} photo="/img/p/tiles-vivah-sanskar.webp" icon="phone" deva="विवाह" title="Registered marriage signing" lines={["Have your marriage signed and registered at the mandir.", "For more information, speak to the receptionist."]} />),
      ...one("gita", (d) => <Service dur={d} flip photo="/img/tv/gita-krishna.webp" icon="phone" deva="भगवद् गीता प्रवचन" title="Bhagwad Gita pravachan" lines={["For funerals and shradh karma programs.", "Contact us for details."]} />),
      ...one("astrology", () => <Astrology data={data} />),
      ...one("halls", (d) => <Halls data={data} links={links} dur={d} />),
      ...one("volunteer", (d) => <Volunteer data={data} links={links} dur={d} />),
      ...one("website", () => <Website data={data} links={links} />),
      ...one("place", (d) => <Place dur={d} />),
    ];
    return out.length ? out : [{ key: "empty", dur: sec, images: [], node: (d) => <Place dur={d} /> }];
  }, [data, links, base, tick]);

  const n = slides.length;
  const at = ((i % n) + n) % n;
  const go = useCallback((d: number) => {
    setPrev(at);
    setI(at + d);
  }, [at]);

  // advance, and draw the progress bar
  useEffect(() => {
    if (paused) return;
    const dur = slides[at].dur * 1000;
    const el = bar.current;
    if (el) {
      el.style.transition = "none";
      el.style.transform = "scaleX(0)";
      void el.offsetWidth;
      el.style.transition = `transform ${dur}ms linear`;
      el.style.transform = "scaleX(1)";
    }
    const id = setTimeout(() => go(1), dur);
    return () => clearTimeout(id);
  }, [at, paused, slides, go]);

  // load the next slide's pictures ahead of time
  useEffect(() => {
    slides[(at + 1) % n]?.images.forEach((src) => {
      const im = new Image();
      im.src = src;
    });
  }, [at, n, slides]);

  // TV remotes send arrow keys: left and right to move, OK to pause
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Enter" || e.key === " ") setPaused((p) => !p);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [go]);

  // clear the previous slide once the crossfade is done
  useEffect(() => {
    if (prev === null) return;
    const id = setTimeout(() => setPrev(null), 1000);
    return () => clearTimeout(id);
  }, [prev, at]);

  return (
    <div className={cx(s.root, lite && s.lite)}>
      <style>{`.film-grain{display:none!important}html,body{background:#0c2433;overflow:hidden}`}</style>
      <div className={s.stage} style={{ transform: `scale(${scale})` }}>
        {slides.map((sl, k) =>
          k === at || k === prev ? (
            <div key={sl.key} className={cx(s.slide, k === at && s.show)} style={{ zIndex: k === at ? 2 : 1 }}>
              {sl.node(sl.dur)}
            </div>
          ) : null,
        )}
        <div ref={bar} className={s.progress} style={{ width: "100%", transform: "scaleX(0)", opacity: paused ? 0 : 1 }} />
      </div>
    </div>
  );
}
