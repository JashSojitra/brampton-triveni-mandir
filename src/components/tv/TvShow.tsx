"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TvData } from "@/lib/tv";
import type { WhatsOnItem } from "@/content/whatsOn";
import { DAYS, fmtClock, fmtRange } from "@/content/timers";
import { settings } from "@/content/site";
import { flyerLive, type TvBuiltin, type TvFlyer } from "@/content/tv";
import s from "./tv.module.css";

type Links = Record<"site" | "whatsapp" | "volunteerForm" | "volunteerChannel" | "classForm" | "hallForm" | "events", string>;
type Slide = { key: string; dur: number; node: (dur: number) => React.ReactNode; images: string[] };

const SITE = "https://bramptontrivenimandir.com";
const STORE = "triveni-tv-data";
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/** Same-origin resized copy, so the offline cache can keep it. */
const img = (src: string, w = 1920) => (src.startsWith("/_next/") ? src : `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`);
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });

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

function torontoNow() {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "America/Toronto" }));
}

function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(torontoNow());
    const id = setInterval(() => setNow(torontoNow()), 20000);
    return () => clearInterval(id);
  }, []);
  return now;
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
  let status = "";
  let open = false;
  if (now) {
    const h = now.getHours() + now.getMinutes() / 60;
    open = h >= 8 && h < 21;
    const mins = now.getHours() * 60 + now.getMinutes();
    const next = data.timers.aarti.map((a) => a.time).find((t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5)) > mins);
    status = open ? (next ? `Next aarti at ${fmtClock(next)}` : "Open until 9 pm") : "Opens at 8 am";
  }
  return (
    <div className={s.top} style={{ color: light ? "#fbf7ec" : "#3b2a22" }}>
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
          <b>{now.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" }).replace("a.m.", "am").replace("p.m.", "pm")}</b>
          <span className={s.dot} style={{ background: open ? "#8ca43e" : "#ab725f" }} />
          {open ? "Open now" : "Closed"}
          {status && <> &nbsp;&nbsp;{status}</>}
        </div>
      )}
    </div>
  );
}

function Foot({ light }: { light?: boolean }) {
  return (
    <div className={s.foot} style={{ color: light ? "#fbf7ec" : "#3b2a22" }}>
      <span>bramptontrivenimandir.com</span>
      <span>{settings.phone}</span>
      <span>{settings.email}</span>
      <span>20 Daviselm Drive, Brampton</span>
    </div>
  );
}

function Photo({ src, style, className, dur }: { src: string; style?: React.CSSProperties; className?: string; dur: number }) {
  return (
    <div className={className} style={{ overflow: "hidden", ...style }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.drift} src={img(src, 1080)} alt="" style={{ ["--dur" as string]: `${dur}s` } as React.CSSProperties} />
    </div>
  );
}

const Up = ({ d = 0, children, style, className }: { d?: number; children: React.ReactNode; style?: React.CSSProperties; className?: string }) => (
  <div className={cx(s.up, className)} style={{ ["--d" as string]: d, ...style } as React.CSSProperties}>
    {children}
  </div>
);

/* ---------- slides ---------- */

function Welcome({ data, dur }: { data: TvData; dur: number }) {
  return (
    <div className={s.night} style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 72% 100%, #1b4a63 0%, #0c2433 55%, #071824 100%)" }}>
      <div style={{ position: "absolute", right: -40, bottom: 0, width: 1240, height: 698 }}>
        <Photo src="/img/approach/back.webp" dur={dur} style={{ position: "absolute", inset: 0, WebkitMaskImage: "linear-gradient(90deg,transparent,#000 22%)", maskImage: "linear-gradient(90deg,transparent,#000 22%)", opacity: 0.55 }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#0c2433 0%,rgba(12,36,51,.6) 18%,rgba(12,36,51,0) 45%)" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/approach/mandir.webp" alt="" style={{ position: "absolute", left: "31.82%", top: "31.88%", width: "40.19%", height: "47.61%", objectFit: "contain", filter: "drop-shadow(0 0 50px rgba(243,220,140,.35))" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/approach/fore.webp" alt="" style={{ position: "absolute", left: 0, top: "81.83%", width: "100%", height: "18.17%", objectFit: "cover", filter: "brightness(.6)" }} />
      </div>
      <Top data={data} light />
      <div className={s.body} style={{ right: 900 }}>
        <Up d={0}><div className={s.deva} style={{ fontSize: 76, marginTop: 90 }}>स्वागत है</div></Up>
        <Up d={1}><h1 className={s.display} style={{ fontSize: 118, marginTop: 20 }}>Welcome to Triveni</h1></Up>
        <Up d={2}><p style={{ fontSize: 36, lineHeight: 1.35, marginTop: 34, color: "rgba(251,247,236,.82)", maxWidth: 820 }}>A Hindu mandir and community centre where we come together through puja, kirtan, pravachan and sewa.</p></Up>
        <Up d={3}><p style={{ fontSize: 34, marginTop: 40 }}><span className={s.chip}>Open every day</span>&nbsp;&nbsp; 8 am to 9 pm</p></Up>
      </div>
      <Foot light />
      <div className={s.rivers} />
    </div>
  );
}

function ComingUp({ data, items }: { data: TvData; items: WhatsOnItem[] }) {
  const list = items.slice(0, 6);
  return (
    <div className={s.night} style={{ position: "absolute", inset: 0 }}>
      <Top data={data} light />
      <div className={s.body}>
        <Up><div className={s.deva} style={{ fontSize: 48 }}>आगामी कार्यक्रम</div></Up>
        <Up d={1}><h2 className={s.display} style={{ fontSize: 96, marginTop: 6 }}>Coming up at Triveni</h2></Up>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "26px 40px", marginTop: 56 }}>
          {list.map((e, i) => {
            const d = e.startsAt ? new Date(e.startsAt) : null;
            return (
              <Up key={e.id ?? e.title} d={2 + i}>
                <div style={{ display: "flex", alignItems: "center", gap: 30, background: "rgba(251,247,236,.07)", borderRadius: 30, padding: "22px 30px", border: "1px solid rgba(251,247,236,.1)" }}>
                  <div style={{ width: 118, height: 118, borderRadius: 24, background: "#e6bc2e", color: "#0c2433", textAlign: "center", flexShrink: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                    {d ? (
                      <>
                        <div style={{ fontSize: 26, fontWeight: 700, textTransform: "uppercase" }}>{d.toLocaleDateString("en-CA", { month: "short", timeZone: "America/Toronto" }).replace(".", "")}</div>
                        <div className={s.display} style={{ fontSize: 56 }}>{d.toLocaleDateString("en-CA", { day: "numeric", timeZone: "America/Toronto" })}</div>
                      </>
                    ) : (
                      <div style={{ fontSize: 24, fontWeight: 700 }}>Soon</div>
                    )}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className={s.display} style={{ fontSize: 44 }}>{e.title}</div>
                    {e.when && <div style={{ fontSize: 28, marginTop: 8, color: "rgba(251,247,236,.75)" }}>{e.when}</div>}
                  </div>
                </div>
              </Up>
            );
          })}
        </div>
      </div>
      <Foot light />
      <div className={s.rivers} />
    </div>
  );
}

/** A flyer uploaded for the TVs: shown exactly as designed, filling the screen. Anything not 16:9 sits on a soft blurred copy of itself. */
function Flyer({ f }: { f: TvFlyer }) {
  const src = img(f.image);
  const w = Math.min(1920, (1080 * f.w) / f.h);
  const h = (w * f.h) / f.w;
  const full = Math.abs(f.w / f.h - 16 / 9) < 0.03;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#071824" }}>
      {!full && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={s.flyerBg} src={src} alt="" />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={f.title} style={{ position: "absolute", width: w, height: h, left: (1920 - w) / 2, top: (1080 - h) / 2, objectFit: "contain", boxShadow: full ? "none" : "0 40px 90px -30px rgba(0,0,0,.7)" }} />
    </div>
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
    <div className={s.ivory} style={{ position: "absolute", inset: 0 }}>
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
    </div>
  );
}

function Week({ data }: { data: TvData }) {
  const rows = [
    ...data.timers.weekly.filter((w) => w.on).sort((a, b) => a.dow - b.dow || a.start.localeCompare(b.start)).map((w) => ({ day: DAYS[w.dow], title: w.title, time: fmtRange(w.start, w.end) })),
    { day: "Every full moon", title: "Purnima program", time: "6:30 to 7:45 pm" },
    ...data.timers.series.map((x) => ({ day: "Once a month", title: x.title, time: fmtRange(x.start, x.end) })),
  ];
  return (
    <div className={s.sand} style={{ position: "absolute", inset: 0 }}>
      <Top data={data} />
      <div className={s.body} style={{ display: "grid", gridTemplateColumns: "620px 1fr", gap: 70 }}>
        <Up>
          <div className={cx(s.card, s.night)} style={{ padding: "54px 56px", height: 770 }}>
            <div className={s.deva} style={{ fontSize: 44 }}>आरती</div>
            <h2 className={s.display} style={{ fontSize: 72, marginTop: 6 }}>Open every day</h2>
            <p style={{ fontSize: 40, marginTop: 10, color: "#f3dc8c", fontWeight: 600 }}>8 am to 9 pm</p>
            <p style={{ fontSize: 30, marginTop: 56, opacity: 0.75 }}>Daily aarti</p>
            {data.timers.aarti.map((a) => (
              <div key={a.time} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: "1px solid rgba(251,247,236,.15)", padding: "18px 0" }}>
                <span style={{ fontSize: 32 }}>{a.label}</span>
                <span className={s.display} style={{ fontSize: 52 }}>{fmtClock(a.time)}</span>
              </div>
            ))}
          </div>
        </Up>
        <div>
          <Up d={1}><div className={s.deva} style={{ fontSize: 48 }}>साप्ताहिक कार्यक्रम</div></Up>
          <Up d={2}><h2 className={s.display} style={{ fontSize: 88, marginTop: 4 }}>Every week at the mandir</h2></Up>
          <div style={{ marginTop: 40 }}>
            {rows.map((r, i) => (
              <Up key={r.title} d={3 + i}>
                <div style={{ display: "grid", gridTemplateColumns: "300px 1fr auto", alignItems: "baseline", gap: 30, padding: "16px 0", borderTop: "2px solid rgba(59,42,34,.12)" }}>
                  <span style={{ fontSize: 32, fontWeight: 700, color: "#8a5443" }}>{r.day}</span>
                  <span className={s.display} style={{ fontSize: 48 }}>{r.title}</span>
                  <span style={{ fontSize: 34, fontWeight: 600 }}>{r.time}</span>
                </div>
              </Up>
            ))}
          </div>
          <Up d={9}><p style={{ fontSize: 30, marginTop: 24, opacity: 0.8 }}>Everyone is welcome. Each program ends with aarti and bhojan together.</p></Up>
        </div>
      </div>
      <div className={s.rivers} />
    </div>
  );
}

function Steps({ steps, light }: { steps: string[]; light?: boolean }) {
  return (
    <div>
      {steps.map((t, i) => (
        <Up key={t} d={2 + i}>
          <div style={{ display: "flex", alignItems: "center", gap: 28, padding: "18px 0" }}>
            <span className={s.display} style={{ width: 84, height: 84, flexShrink: 0, borderRadius: "50%", background: light ? "#e6bc2e" : "#0c2433", color: light ? "#0c2433" : "#e6bc2e", fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
            <span style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.2 }}>{t}</span>
          </div>
        </Up>
      ))}
    </div>
  );
}

function WhatsApp({ data, links }: { data: TvData; links: Links }) {
  return (
    <div className={s.ivory} style={{ position: "absolute", inset: 0 }}>
      <Top data={data} />
      <div className={s.body} style={{ display: "grid", gridTemplateColumns: "1fr 560px", gap: 100, alignItems: "center" }}>
        <div>
          <Up><span className={s.chip} style={{ background: "#8ca43e", color: "#fbf7ec" }}>Never miss a program</span></Up>
          <Up d={1}><h2 className={s.display} style={{ fontSize: 100, marginTop: 24 }}>Follow our WhatsApp channel</h2></Up>
          <div style={{ marginTop: 34 }}>
            <Steps steps={["Open your phone camera", "Point it at the code", "Tap the link that appears", "Press Follow in WhatsApp"]} />
          </div>
        </div>
        <Up d={2}><Qr svg={data.qr[links.whatsapp]} label="Scan to follow" size={480} /></Up>
      </div>
      <Foot />
      <div className={s.rivers} />
    </div>
  );
}

function Classes({ data, links, items }: { data: TvData; links: Links; items: WhatsOnItem[] }) {
  return (
    <div className={s.ivory} style={{ position: "absolute", inset: 0 }}>
      <Top data={data} />
      <div className={s.body} style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: 70 }}>
        <div>
          <Up><div className={s.deva} style={{ fontSize: 48 }}>त्रिवेणी विद्या</div></Up>
          <Up d={1}><h2 className={s.display} style={{ fontSize: 92, marginTop: 4 }}>Classes for every age</h2></Up>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "18px 22px", marginTop: 44 }}>
            {items.slice(0, 12).map((c, i) => (
              <Up key={c.id ?? c.title} d={2 + i * 0.5}>
                <div style={{ background: "#f2ead6", borderRadius: 26, padding: "18px 24px", height: 118 }}>
                  <div className={s.display} style={{ fontSize: 34 }}>{c.title}</div>
                  {c.when && <div style={{ fontSize: 26, marginTop: 4, color: "#8a5443", fontWeight: 600 }}>{c.when}</div>}
                </div>
              </Up>
            ))}
          </div>
        </div>
        <div style={{ paddingTop: 110 }}>
          <Up d={3}><Qr svg={data.qr[links.classForm]} label="Scan to register" size={376} /></Up>
          <Up d={4}><p style={{ fontSize: 30, marginTop: 30, lineHeight: 1.35 }}>Questions? Ask at reception or call {settings.phone}.</p></Up>
        </div>
      </div>
      <Foot />
      <div className={s.rivers} />
    </div>
  );
}

function Services({ data, dur }: { data: TvData; dur: number }) {
  const list = [
    { t: "Hall bookings", d: "Kailash and Vaikunth halls for weddings, birthdays, baby showers and more.", src: "/img/p/tiles-book-a-hall.webp" },
    { t: "Registered marriage signing", d: "Legal marriage signing at the mandir. Ask the receptionist.", src: "/img/p/tiles-vivah-sanskar.webp" },
    { t: "Bhagwad Gita pravachan", d: "For funerals and shradh karma programs.", src: "/img/p/tiles-pujas-and-sanskars.webp" },
    { t: "Astrology", d: "Have your birth chart read by Dr. Yudhishthir Dhanrajh.", src: "/img/p/tiles-jyotish.webp" },
  ];
  return (
    <div className={s.night} style={{ position: "absolute", inset: 0 }}>
      <Top data={data} light />
      <div className={s.body}>
        <Up><div className={s.deva} style={{ fontSize: 48 }}>सेवाएँ</div></Up>
        <Up d={1}><h2 className={s.display} style={{ fontSize: 92, marginTop: 4 }}>Services at the mandir</h2></Up>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 36, marginTop: 50 }}>
          {list.map((x, i) => (
            <Up key={x.t} d={2 + i}>
              <div className={s.card} style={{ background: "rgba(251,247,236,.06)", border: "1px solid rgba(251,247,236,.1)", height: 560 }}>
                <Photo src={x.src} dur={dur} style={{ height: 300 }} />
                <div style={{ padding: "26px 30px" }}>
                  <div className={s.display} style={{ fontSize: 40 }}>{x.t}</div>
                  <p style={{ fontSize: 27, lineHeight: 1.35, marginTop: 12, color: "rgba(251,247,236,.78)" }}>{x.d}</p>
                </div>
              </div>
            </Up>
          ))}
        </div>
        <Up d={6}><p style={{ fontSize: 32, marginTop: 34, color: "#f3dc8c", fontWeight: 600 }}>To book, speak to the receptionist, call {settings.phone} or email {settings.email}</p></Up>
      </div>
      <div className={s.rivers} />
    </div>
  );
}

function Halls({ data, links, dur }: { data: TvData; links: Links; dur: number }) {
  return (
    <div className={s.ivory} style={{ position: "absolute", inset: 0 }}>
      <Photo src="/img/p/halls-hall-kailash-photo-1.webp" dur={dur} style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 880 }} />
      <Photo src="/img/p/halls-hall-vaikunth-photo-1.webp" dur={dur} style={{ position: "absolute", left: 600, top: 560, width: 420, height: 380, borderRadius: 36, border: "12px solid #fbf7ec" }} />
      <div style={{ position: "absolute", left: 1090, right: 96, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Up><div className={s.deva} style={{ fontSize: 48 }}>कैलाश और वैकुंठ</div></Up>
        <Up d={1}><h2 className={s.display} style={{ fontSize: 96, marginTop: 4 }}>Two beautiful halls for your celebration</h2></Up>
        <Up d={2}><p style={{ fontSize: 34, lineHeight: 1.4, marginTop: 24 }}>Weddings, receptions, birthdays, baby showers, anniversaries and community dinners.</p></Up>
        <div style={{ display: "flex", alignItems: "center", gap: 40, marginTop: 40 }}>
          <Up d={3}><Qr svg={data.qr[links.hallForm]} label="Booking form" size={230} /></Up>
          <Up d={4}><p style={{ fontSize: 32, lineHeight: 1.4, fontWeight: 600 }}>Or call {settings.phone}<br />{settings.email}</p></Up>
        </div>
      </div>
      <div className={s.rivers} />
    </div>
  );
}

function Volunteer({ data, links }: { data: TvData; links: Links }) {
  return (
    <div className={s.gold} style={{ position: "absolute", inset: 0, color: "#0c2433" }}>
      <Top data={data} />
      <div className={s.body} style={{ display: "grid", gridTemplateColumns: "1fr 700px", gap: 80, alignItems: "center" }}>
        <div>
          <Up><div className={s.deva} style={{ fontSize: 52, color: "#8a5443" }}>सेवा</div></Up>
          <Up d={1}><h2 className={s.display} style={{ fontSize: 100, marginTop: 4 }}>Volunteer your time</h2></Up>
          <Up d={1.5}><p style={{ fontSize: 32, marginTop: 14 }}>Meet friends, complete your 40 hours of service and perform sewa.</p></Up>
          <div style={{ marginTop: 20 }}>
            <Steps light steps={["Sign up once on the form", "Follow the volunteer channel", "Come to any program and check in at reception", "Sign in and out in the log book"]} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 36 }}>
          <Up d={3}><Qr svg={data.qr[links.volunteerForm]} label="Sign up" size={280} /></Up>
          <Up d={4}><Qr svg={data.qr[links.volunteerChannel]} label="Volunteer channel" size={280} /></Up>
        </div>
      </div>
      <Foot />
    </div>
  );
}

function Website({ data, links }: { data: TvData; links: Links }) {
  return (
    <div className={s.night} style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 80% 50%, #1b4a63 0%, #0c2433 60%)" }}>
      <Top data={data} light />
      <div className={s.body} style={{ display: "grid", gridTemplateColumns: "1fr 520px", gap: 100, alignItems: "center" }}>
        <div>
          <Up><span className={s.chip}>Our new website</span></Up>
          <Up d={1}><h2 className={s.display} style={{ fontSize: 110, marginTop: 24 }}>The whole mandir in your pocket</h2></Up>
          <Up d={2}><p style={{ fontSize: 38, lineHeight: 1.4, marginTop: 28, color: "rgba(251,247,236,.82)", maxWidth: 900 }}>Events, classes, hall bookings, aarti times, photos and live streams, all in one place.</p></Up>
          <Up d={3}><p className={s.display} style={{ fontSize: 54, marginTop: 40, color: "#f3dc8c" }}>bramptontrivenimandir.com</p></Up>
        </div>
        <Up d={2}><Qr svg={data.qr[links.site]} label="Scan to visit" size={440} /></Up>
      </div>
      <div className={s.rivers} />
    </div>
  );
}

function Place({ dur }: { dur: number }) {
  const photos = ["strip-row-1-photo-1", "strip-row-1-photo-2", "strip-row-1-photo-3", "strip-row-1-photo-4", "strip-row-1-photo-5", "strip-row-1-photo-6", "strip-row-2-photo-1", "strip-row-2-photo-2", "strip-row-2-photo-3"];
  return (
    <div style={{ position: "absolute", inset: 0, background: "#0c2433" }}>
      <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gridTemplateRows: "repeat(3,1fr)", gap: 8 }}>
        {photos.map((p) => <Photo key={p} src={`/img/p/${p}.webp`} dur={dur} style={{ opacity: 0.8 }} />)}
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(12,36,51,.9) 0%, rgba(12,36,51,.55) 45%, rgba(12,36,51,.2) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", color: "#fbf7ec" }}>
        <Up>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/seal-white.png" alt="" style={{ width: 130, height: 130 }} />
        </Up>
        <Up d={1}><h2 className={s.display} style={{ fontSize: 132, marginTop: 24 }}>There is a place<br />for you at Triveni</h2></Up>
        <Up d={2}><p className={s.deva} style={{ fontSize: 56, marginTop: 24, color: "#f3dc8c" }}>हर हर महादेव</p></Up>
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

  // settings from the address: ?sec=15 per slide, ?lite=1 for slow TVs, ?slide=3 to start on a slide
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

  // keep working offline: cached copy of the slides, the worker keeps page and images
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || "null") as TvData | null;
      if (saved && saved.at > initial.at) setData(saved);
      localStorage.setItem(STORE, JSON.stringify(saved && saved.at > initial.at ? saved : initial));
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
    const classes = data.classes;
    const flyers = cfg.flyers
      .filter((f) => flyerLive(f, today()))
      .map<Slide>((f) => ({ key: `f-${f.id}`, dur: sec + 3, images: [img(f.image)], node: () => <Flyer f={f} /> }));
    const info = (id: TvBuiltin, node: (d: number) => React.ReactNode, ok = true): Slide[] => (on(id) && ok ? [{ key: id, dur: sec, node, images: [] }] : []);
    const welcome = info("welcome", (d) => <Welcome data={data} dur={d} />);
    const rest = [
      ...info("coming", () => <ComingUp data={data} items={events} />, events.length > 0),
      ...info("whatsapp", () => <WhatsApp data={data} links={links} />),
      ...info("week", () => <Week data={data} />),
      ...info("unite", (d) => <Unite data={data} dur={d} />),
      ...info("classes", () => <Classes data={data} links={links} items={classes} />, classes.length > 0),
      ...info("services", (d) => <Services data={data} dur={d} />),
      ...info("halls", (d) => <Halls data={data} links={links} dur={d} />),
      ...info("volunteer", () => <Volunteer data={data} links={links} />),
      ...info("website", () => <Website data={data} links={links} />),
      ...info("place", (d) => <Place dur={d} />),
    ];
    let out: Slide[];
    if (!cfg.mix || !flyers.length) out = [...welcome, ...flyers, ...rest];
    else {
      // a flyer after every few built-in slides, cycling through the flyers
      out = [...welcome];
      let k = 0;
      const rounds = Math.max(1, Math.ceil(flyers.length / Math.max(1, Math.floor(rest.length / cfg.mix))));
      for (let r = 0; r < rounds; r++) {
        rest.forEach((sl, j) => {
          out.push({ ...sl, key: `${sl.key}-${r}` });
          if ((j + 1) % cfg.mix === 0) { const f = flyers[k++ % flyers.length]; out.push({ ...f, key: `${f.key}-${r}-${j}` }); }
        });
      }
      // make sure every flyer came up at least once
      while (k < flyers.length) out.push(flyers[k++]);
    }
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

  // TV remotes send arrow keys: left/right to move, OK to pause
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
