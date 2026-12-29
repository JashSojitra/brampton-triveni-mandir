"use client";

import { useEffect, useRef, useState } from "react";
import Image from "@/components/ui/SiteImage";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { news, stations } from "./data";
import { live, useWorld, worldStore } from "./store";
import { RIVERS } from "./landform";
import NewsletterForm from "../NewsletterForm";
import AutoCarousel from "../ui/AutoCarousel";
import Deva from "../ui/Deva";
import { AartiDial } from "../AartiClock";
import { highlights, settings, shivaFinished, shivaJourney } from "@/content/site";
import { announcements, events, type WhatsOnItem } from "@/content/whatsOn";

/* ---------- what each station shows ---------- */

function Actions({ items }: { items: { label: string; href: string; primary?: boolean }[] }) {
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {items.map((a) =>
        a.href.startsWith("/") ? (
          <Link key={a.label} href={a.href} className={`btn ${a.primary ? "btn-gold" : "bg-sand text-ink hover:bg-gold-soft"}`}>
            {a.label}
          </Link>
        ) : (
          <a key={a.label} href={a.href} target={a.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={`btn ${a.primary ? "btn-gold" : "bg-sand text-ink hover:bg-gold-soft"}`}>
            {a.label}
          </a>
        ),
      )}
    </div>
  );
}

function NoticeBoard() {
  const items: WhatsOnItem[] = [...events, ...announcements];
  const [pick, setPick] = useState<WhatsOnItem | null>(null);
  return (
    <AnimatePresence mode="wait" initial={false}>
      {pick ? (
        <motion.div key="detail" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
          <button type="button" onClick={() => setPick(null)} className="mb-4 text-sm font-bold text-terra-deep">
            <span className="link-underline">Back to the board</span>
          </button>
          <div className="relative h-[46vh] overflow-hidden rounded-2xl bg-night">
            <Image src={pick.image} alt="" fill sizes="20vw" className="scale-125 object-cover opacity-40 blur-2xl" aria-hidden />
            <Image src={pick.image} alt={pick.title} fill sizes="600px" className="object-contain p-2" />
          </div>
          <h3 className="font-display t-3 mt-4">{pick.title}</h3>
          {pick.when && <p className="mt-1 font-bold text-terra-deep">{pick.when}</p>}
          {pick.detail && <p className="mt-2 text-ink/75">{pick.detail}</p>}
          {pick.action && <Actions items={[{ ...pick.action, primary: true }]} />}
        </motion.div>
      ) : (
        <motion.ul key="grid" className="columns-2 gap-3 [&>li]:mb-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {items.map((it, i) => (
            <motion.li key={it.title} className="break-inside-avoid" initial={{ opacity: 0, y: 16, rotate: i % 2 ? 1.5 : -1.5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <button type="button" onClick={() => setPick(it)} className="group block w-full rounded-xl bg-white p-2 text-left shadow-[0_8px_20px_-10px_rgba(12,36,51,.4)] transition-transform hover:-rotate-1 hover:scale-[1.02]">
                <span className="relative block overflow-hidden rounded-lg" style={{ aspectRatio: `${Math.min(1.9, Math.max(0.62, it.w / it.h))}` }}>
                  <Image src={it.image} alt="" fill sizes="220px" className="object-cover" />
                </span>
                <span className="mt-2 block px-1 text-[0.8rem] font-bold text-terra-deep">{it.when}</span>
                <span className="block px-1 pb-1 font-display text-[0.98rem] font-extrabold leading-snug">{it.title}</span>
              </button>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </AnimatePresence>
  );
}

function Content({ id }: { id: string }) {
  const sk = highlights[0];
  const bj = highlights[1];
  switch (id) {
    case "mandir":
      return (
        <>
          <p className="text-ink/75">Open every day, 8 am to 9 pm, at 20 Daviselm Drive, Brampton. Walk in for darshan, stay for aarti.</p>
          <div className="mx-auto mt-4 max-w-[260px]">
            <AartiDial />
          </div>
          <Actions items={[{ label: "Plan your visit", href: "/visit", primary: true }, { label: "Directions", href: settings.mapsUrl }]} />
        </>
      );
    case "sundarkand":
      return (
        <>
          <Deva hi={sk.devanagari} />
          <p className="mt-3 text-ink/75">{sk.body}</p>
          <p className="mt-3 font-bold text-terra-deep">{sk.when}</p>
          <Actions items={[...sk.actions.map((a, i) => ({ ...a, primary: i === 0 })), { label: "Event details", href: "/events#sundarkand" }]} />
        </>
      );
    case "bhajan":
      return (
        <>
          <Deva hi={bj.devanagari} />
          <p className="mt-3 text-ink/75">{bj.body}</p>
          <p className="mt-3 font-bold text-terra-deep">{bj.when}</p>
          <Actions items={[{ ...bj.actions[0], primary: true }, { label: "Event details", href: "/events#bhajan" }]} />
        </>
      );
    case "chowki":
      return (
        <>
          <Deva hi="माता जी की चौकी" en="an evening for Mata Rani" />
          <p className="mt-3 text-ink/75">An evening of bhajans, dance and aarti for Mata Rani, followed by bhojan. Held monthly at the mandir, and families can book a chowki for their own celebration.</p>
          <Actions items={[{ label: `Call ${settings.phone} to book`, href: settings.phoneHref, primary: true }, { label: "All services", href: "/services" }]} />
        </>
      );
    case "news":
      return (
        <>
          <ul className="space-y-3">
            {news.map((n, i) => (
              <motion.li key={n.title} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="rounded-2xl bg-sand p-4">
                <p className="text-xs font-bold text-terra-deep">{n.date}</p>
                <p className="font-display mt-1 text-lg font-extrabold leading-snug">{n.title}</p>
                <p className="mt-1 text-sm text-ink/70">{n.body}</p>
              </motion.li>
            ))}
          </ul>
          <div className="on-night mt-5 rounded-2xl bg-night p-5 text-ivory">
            <p className="font-display text-lg font-extrabold">Get the newsletter</p>
            <p className="mb-3 text-sm text-ivory/70">Twice a month, straight to your inbox.</p>
            <NewsletterForm compact />
          </div>
        </>
      );
    case "board":
      return <NoticeBoard />;
    case "ashram":
      return (
        <>
          <p className="text-ink/75">Badrinaath Ashram in Spring Garden, on the Essequibo Coast of Guyana, is home to the 50 ft Bhagwan Shiva murti conceived by Pandit Munesh Dhanrajh, founder of Brampton Triveni Mandir.</p>
          <p className="mt-3 text-sm text-ink/55">This building is a placeholder until photos of the ashram are added.</p>
          <Actions items={[{ label: "Visit badrinaath.com", href: settings.guyana.url, primary: true }, { label: "Read our story", href: "/our-story" }]} />
        </>
      );
    case "shiva":
      return (
        <>
          <AutoCarousel photos={shivaFinished} label="The finished Shiva murti" className="aspect-[4/3]" />
          <ol className="mt-5 space-y-3 border-l-2 border-gold/50 pl-4">
            {shivaJourney.map((s) => (
              <li key={s.year}>
                <span className="font-display font-black text-terra-deep">{s.year}</span>
                <span className="ml-2 text-sm text-ink/75">{s.text}</span>
              </li>
            ))}
          </ol>
          <Actions items={[{ label: "The full story", href: "/our-story", primary: true }, { label: "Visit badrinaath.com", href: settings.guyana.url }]} />
        </>
      );
    default:
      return null;
  }
}

/* ---------- overlay UI ---------- */

const MAP = { x0: -46, x1: 46, z0: -30, z1: 26 };
const toMap = (x: number, z: number) => [x - MAP.x0, z - MAP.z0] as const;

/** Top-down map: rivers, every place, and you. Tap anywhere on it to walk there. */
function Minimap({ className = "" }: { className?: string }) {
  const me = useRef<SVGGElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const near = useWorld((s) => s.near);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const [x, z] = toMap(live.x, live.z);
      me.current?.setAttribute("transform", `translate(${x} ${z}) rotate(${180 - (live.heading * 180) / Math.PI})`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const river = (pts: [number, number][]) => pts.map(([x, z], i) => `${i ? "L" : "M"}${toMap(x, z).join(" ")}`).join(" ");
  const walkTo = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = svg.current!.getBoundingClientRect();
    const x = MAP.x0 + ((e.clientX - r.left) / r.width) * (MAP.x1 - MAP.x0);
    const z = MAP.z0 + ((e.clientY - r.top) / r.height) * (MAP.z1 - MAP.z0);
    worldStore.set({ target: [x, z], open: null });
  };
  return (
    <div className={`overflow-hidden rounded-2xl bg-ivory/92 p-1.5 shadow-[0_12px_40px_-12px_rgba(12,36,51,.5)] ring-1 ring-ink/10 backdrop-blur ${className}`}>
      <svg ref={svg} viewBox={`0 0 ${MAP.x1 - MAP.x0} ${MAP.z1 - MAP.z0}`} className="block h-full w-full cursor-crosshair rounded-xl bg-[#a9c95a]" onPointerDown={walkTo} role="img" aria-label="Map of the world. Tap to walk there.">
        <rect x="0" y="0" width="100%" height="100%" fill="#9cc04a" />
        <circle cx={-MAP.x0 - 20} cy={-MAP.z0 + 2.5} r="7.5" fill="#efdcb0" />
        <circle cx={-MAP.x0 + 18} cy={-MAP.z0 - 1} r="6.5" fill="#efdcb0" />
        {(["ganga", "yamuna", "saraswati"] as const).map((k) => (
          <path key={k} d={river(RIVERS[k].pts)} stroke="#3e94b8" strokeWidth={RIVERS[k].w[0] * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ))}
        <path d={river(RIVERS.merged.pts)} stroke="#3e94b8" strokeWidth={7.5} fill="none" strokeLinecap="round" />
        <rect x={-MAP.x0 - 6.5} y={-MAP.z0 + 4.8} width="13.6" height="2.4" rx="1" fill="#7a4e32" />
        {stations.map((st) => {
          const [x, z] = toMap(st.pos[0], st.pos[1]);
          return (
            <g key={st.id} transform={`translate(${x} ${z})`}>
              <circle r={near === st.id ? 3 : 2.2} fill={st.color} stroke="#fdfaf1" strokeWidth="0.9" />
            </g>
          );
        })}
        <g ref={me}>
          <circle r="3.4" fill="#fdfaf1" opacity="0.5" />
          <path d="M0 -3 L2.2 2.2 L0 1 L-2.2 2.2 Z" fill="#3b2a22" />
        </g>
      </svg>
    </div>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return <kbd className="grid h-7 min-w-7 place-items-center rounded-md bg-ivory/15 px-1.5 font-sans text-xs font-bold ring-1 ring-ivory/30">{children}</kbd>;
}

export default function Panels() {
  const near = useWorld((s) => s.near);
  const open = useWorld((s) => s.open);
  const zone = useWorld((s) => s.zone);
  const [menu, setMenu] = useState(false);
  const [hint, setHint] = useState(true);
  const nearStation = stations.find((s) => s.id === near);
  const openStation = stations.find((s) => s.id === open);

  // the how-to card stays until the visitor has actually moved a little
  useEffect(() => {
    const start = { x: live.x, z: live.z };
    const id = setInterval(() => {
      if (Math.hypot(live.x - start.x, live.z - start.z) > 4) {
        setHint(false);
        clearInterval(id);
      }
    }, 300);
    const t = setTimeout(() => setHint(false), 20000);
    return () => {
      clearInterval(id);
      clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
      if (e.key.toLowerCase() === "m" && !(e.target as HTMLElement)?.closest("input,textarea")) setMenu((m) => !m);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const travel = (id: string) => {
    const s = stations.find((x) => x.id === id)!;
    worldStore.set({ target: s.pos, open: null });
    setMenu(false);
  };

  const zoneName = zone === "Guyana" ? "Badrinaath Ashram, Guyana" : zone === "Brampton" ? "Triveni Mandir, Brampton" : "The sangam of three rivers";
  const groups = (["Brampton", "Guyana"] as const).map((z) => ({ z, items: stations.filter((s) => s.zone === z) }));

  return (
    <>
      {/* top bar: leave, where you are, places */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 md:p-5">
        <Link href="/" className="pointer-events-auto flex items-center gap-2 rounded-full bg-ivory/95 py-1.5 pl-1.5 pr-4 text-sm font-bold shadow-lg ring-1 ring-ink/10 backdrop-blur transition-colors hover:bg-gold">
          <Image src="/img/seal-colour.png" alt="" width={32} height={32} className="h-8 w-8" />
          <span>Exit<span className="hidden sm:inline"> to site</span></span>
        </Link>
        <AnimatePresence mode="wait">
          <motion.p key={zone} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="mt-1 hidden rounded-full bg-night/75 px-4 py-1.5 text-sm font-bold text-ivory backdrop-blur md:block">
            {zoneName}
          </motion.p>
        </AnimatePresence>
        <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="places" className="pointer-events-auto flex items-center gap-2 rounded-full bg-ivory/95 px-4 py-2.5 text-sm font-bold shadow-lg ring-1 ring-ink/10 backdrop-blur transition-colors hover:bg-gold">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
            <circle cx="12" cy="10" r="2.3" />
          </svg>
          Places
        </button>
      </div>

      {/* minimap */}
      <Minimap className="absolute bottom-5 left-5 z-10 hidden h-[148px] w-[243px] md:block" />
      <Minimap className="absolute right-3 top-[4.2rem] z-10 h-[78px] w-[128px] md:hidden" />

      {/* places drawer */}
      <AnimatePresence>
        {menu && (
          <>
            <motion.button type="button" aria-label="Close places" className="absolute inset-0 z-30 bg-night/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)} />
            <motion.nav
              id="places"
              aria-label="Places"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="absolute inset-x-0 bottom-0 z-40 max-h-[75svh] overflow-y-auto rounded-t-[1.8rem] bg-ivory p-5 shadow-2xl md:inset-x-auto md:bottom-auto md:right-5 md:top-[4.6rem] md:w-80 md:rounded-[1.6rem]"
              data-lenis-prevent
            >
              <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-ink/15 md:hidden" />
              <p className="font-display text-xl font-extrabold">Go to a place</p>
              <p className="text-sm text-ink/60">Your diya will walk you there.</p>
              {groups.map((g) => (
                <div key={g.z} className="mt-4">
                  <p className="px-2 text-xs font-bold text-terra-deep">{g.z}</p>
                  <ul className="mt-1">
                    {g.items.map((s) => (
                      <li key={s.id}>
                        <button type="button" onClick={() => travel(s.id)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-sand active:scale-[.98]">
                          <span className="h-3 w-3 shrink-0 rounded-full ring-2 ring-white" style={{ background: s.color }} />
                          <span className="min-w-0">
                            <span className="block text-[15px] font-bold leading-tight">{s.label}</span>
                            <span className="block truncate text-xs text-ink/55">{s.hint}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </motion.nav>
          </>
        )}
      </AnimatePresence>

      {/* how to move: until the visitor has moved */}
      <AnimatePresence>
        {hint && !open && !nearStation && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center px-4">
            <div className="on-night flex items-center gap-4 rounded-2xl bg-night/85 px-5 py-3 text-sm text-ivory backdrop-blur">
              <span className="hidden items-center gap-1 md:flex">
                <Key>W</Key>
                <Key>A</Key>
                <Key>S</Key>
                <Key>D</Key>
              </span>
              <span>
                <span className="font-bold">Tap the ground to walk</span>
                <span className="text-ivory/70">, then reach a glowing ring to open it</span>
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* nearby prompt */}
      <AnimatePresence>
        {nearStation && !open && (
          <motion.div key={nearStation.id} initial={{ opacity: 0, y: 30, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }} transition={{ type: "spring", stiffness: 380, damping: 26 }} className="absolute inset-x-0 bottom-6 z-10 flex justify-center px-4">
            <button type="button" onClick={() => worldStore.set({ open: nearStation.id })} className="flex max-w-full items-center gap-3 rounded-full bg-ivory py-2 pl-2 pr-5 text-left shadow-2xl ring-2 ring-gold transition-transform active:scale-95">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full font-display text-sm font-black text-ink" style={{ background: nearStation.color }}>
                <span className="hidden md:inline">E</span>
                <svg viewBox="0 0 24 24" className="h-5 w-5 md:hidden" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
              <span className="min-w-0">
                <span className="block truncate font-display text-[17px] font-extrabold leading-tight">Open {nearStation.label}</span>
                <span className="block truncate text-xs text-ink/60">{nearStation.hint}</span>
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* station panel */}
      <AnimatePresence>
        {openStation && (
          <>
            <motion.button type="button" aria-label="Close" className="absolute inset-0 z-30 bg-night/25 md:bg-transparent" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => worldStore.set({ open: null })} />
            <motion.aside
              key={openStation.id}
              role="dialog"
              aria-label={openStation.label}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 34 }}
              className="absolute inset-x-0 bottom-0 z-40 max-h-[82svh] overflow-y-auto overscroll-contain rounded-t-[1.8rem] bg-ivory p-6 text-ink shadow-2xl md:inset-y-5 md:left-auto md:right-5 md:max-h-none md:w-[440px] md:rounded-[1.8rem] md:p-8"
              data-lenis-prevent
            >
              <div className="mx-auto -mt-2 mb-3 h-1.5 w-10 rounded-full bg-ink/15 md:hidden" />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-ink/55">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: openStation.color }} />
                    {openStation.zone}
                  </span>
                  <h2 className="font-display t-2 mt-1">{openStation.label}</h2>
                </div>
                <button type="button" onClick={() => worldStore.set({ open: null })} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sand transition-colors hover:bg-gold" aria-label="Close">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
              <div className="mt-5">
                <Content id={openStation.id} />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
