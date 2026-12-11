"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { settings } from "@/content/site";
import { useToast } from "./ui/Toast";

const HALLS = ["Hall Kailash", "Hall Vaikunth", "Not sure yet"];
const OCCASIONS = ["Wedding or Vivah Sanskar", "Reception", "Engagement", "Birthday", "Baby shower", "Cultural show", "Community or corporate event", "Something else"];
const ADDONS = ["Catering", "Panditji for a puja", "Sound system", "Projector screens", "Decorations"];

type Data = {
  date: string;
  time: string;
  hall: string;
  occasion: string;
  guests: string;
  addons: string[];
  name: string;
  phone: string;
  email: string;
  notes: string;
};

const empty: Data = { date: "", time: "", hall: "", occasion: "", guests: "", addons: [], name: "", phone: "", email: "", notes: "" };
const steps = ["Your event", "Guests and extras", "How to reach you"];

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`relative rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-all active:scale-95 ${on ? "bg-ink text-ivory ring-ink" : "bg-ivory text-ink ring-ink/15 hover:ring-ink/40"}`}
    >
      {on && (
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="mr-1.5 inline-block" aria-hidden>
          ✓
        </motion.span>
      )}
      {children}
    </button>
  );
}

const input = "w-full rounded-xl bg-ivory px-4 py-3 ring-1 ring-ink/15 outline-none transition-shadow focus:ring-2 focus:ring-terra";

/** A three-step hall request. Validates each step, then hands the details to the visitor's email app. */
export default function HallRequestForm() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [d, setD] = useState<Data>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [today, setToday] = useState<string | undefined>(undefined);
  const toast = useToast();

  // the earliest bookable date is worked out in the browser, after the page loads
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);

  const set = <K extends keyof Data>(k: K, v: Data[K]) => {
    setD((x) => ({ ...x, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  const validate = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!d.date) e.date = "Pick a date, even an approximate one";
      if (!d.occasion) e.occasion = "Choose the closest occasion";
    }
    if (s === 1 && !d.guests) e.guests = "Roughly how many guests?";
    if (s === 2) {
      if (!d.name.trim()) e.name = "Add your name";
      if (!d.phone.trim() && !d.email.trim()) e.phone = "Add a phone number or an email so we can reply";
      if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) e.email = "That email doesn't look right";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validate(step)) return;
    setDir(1);
    setStep((s) => s + 1);
  };
  const back = () => {
    setDir(-1);
    setStep((s) => s - 1);
  };

  const send = () => {
    if (!validate(2)) return;
    const when = new Date(d.date + "T12:00:00").toLocaleDateString("en-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    const body = [
      `Hall request from the website`,
      ``,
      `Occasion: ${d.occasion}`,
      `Date: ${when}${d.time ? `, ${d.time}` : ""}`,
      `Hall: ${d.hall || "Not sure yet"}`,
      `Guests: about ${d.guests}`,
      `Extras: ${d.addons.length ? d.addons.join(", ") : "None yet"}`,
      ``,
      `Name: ${d.name}`,
      `Phone: ${d.phone || "-"}`,
      `Email: ${d.email || "-"}`,
      d.notes ? `\nNotes: ${d.notes}` : "",
    ].join("\n");
    const href = `mailto:${settings.email}?subject=${encodeURIComponent(`Hall request: ${d.occasion}, ${when}`)}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    setSent(true);
    toast({ title: "Request ready to send", body: "Your email app opened with everything filled in." });
  };

  if (sent)
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="rounded-[1.8rem] bg-ivory p-8 text-center md:p-12" role="status">
        <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold">
          <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="#3b2a22" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <motion.path d="M5 12.5l4.2 4.2L19 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.25, duration: 0.5 }} />
          </svg>
        </motion.div>
        <h3 className="font-display t-2 mt-6">Press send in your email app</h3>
        <p className="mx-auto mt-3 max-w-md text-ink/75">
          We filled in a message to {settings.email} with your request. Once it&apos;s sent, the bookings team will reply about availability and pricing.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={settings.phoneHref} className="btn btn-ink">
            Or call {settings.phone}
          </a>
          <button
            type="button"
            className="btn bg-sand text-ink hover:bg-gold-soft"
            onClick={() => {
              setSent(false);
              setStep(0);
              setD(empty);
            }}
          >
            Start a new request
          </button>
        </div>
        <p className="mt-6 text-sm text-ink/55">
          Email app didn&apos;t open?{" "}
          <a href={settings.hallBookingForm} target="_blank" rel="noreferrer" className="link-underline font-semibold">
            Use the booking form instead
          </a>
        </p>
      </motion.div>
    );

  return (
    <div className="rounded-[1.8rem] bg-sand p-6 md:p-10">
      {/* progress */}
      <ol className="flex gap-2" aria-label="Steps">
        {steps.map((s, i) => (
          <li key={s} className="flex-1">
            <span className="block h-1.5 overflow-hidden rounded-full bg-ink/10">
              <motion.span className="block h-full rounded-full bg-terra-deep" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
            </span>
            <span className={`mt-2 block text-xs font-semibold ${i === step ? "text-ink" : "text-ink/45"}`} aria-current={i === step ? "step" : undefined}>
              {s}
            </span>
          </li>
        ))}
      </ol>

      <div className="relative mt-8 min-h-[320px] overflow-hidden">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ x: dir * 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: dir * -40, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {step === 0 && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold">Date</span>
                    <input type="date" className={input} value={d.date} min={today} onChange={(e) => set("date", e.target.value)} aria-invalid={!!errors.date} />
                    {errors.date && <span className="mt-1 block text-sm font-semibold text-terra-deep">{errors.date}</span>}
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold">Time of day (optional)</span>
                    <select className={input} value={d.time} onChange={(e) => set("time", e.target.value)}>
                      <option value="">Choose</option>
                      <option>Morning</option>
                      <option>Afternoon</option>
                      <option>Evening</option>
                      <option>Full day</option>
                    </select>
                  </label>
                </div>
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold">Occasion</legend>
                  <div className="flex flex-wrap gap-2">
                    {OCCASIONS.map((o) => (
                      <Chip key={o} on={d.occasion === o} onClick={() => set("occasion", o)}>
                        {o}
                      </Chip>
                    ))}
                  </div>
                  {errors.occasion && <span className="mt-2 block text-sm font-semibold text-terra-deep">{errors.occasion}</span>}
                </fieldset>
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold">Hall</legend>
                  <div className="flex flex-wrap gap-2">
                    {HALLS.map((h) => (
                      <Chip key={h} on={d.hall === h} onClick={() => set("hall", h)}>
                        {h}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
              </>
            )}

            {step === 1 && (
              <>
                <label className="block max-w-xs">
                  <span className="mb-1.5 block text-sm font-semibold">How many guests?</span>
                  <input type="number" inputMode="numeric" min={1} className={input} placeholder="e.g. 150" value={d.guests} onChange={(e) => set("guests", e.target.value)} aria-invalid={!!errors.guests} />
                  {errors.guests && <span className="mt-1 block text-sm font-semibold text-terra-deep">{errors.guests}</span>}
                </label>
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold">Anything you&apos;d like us to arrange?</legend>
                  <div className="flex flex-wrap gap-2">
                    {ADDONS.map((a) => (
                      <Chip key={a} on={d.addons.includes(a)} onClick={() => set("addons", d.addons.includes(a) ? d.addons.filter((x) => x !== a) : [...d.addons, a])}>
                        {a}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold">Notes (optional)</span>
                  <textarea rows={3} className={input} placeholder="Timings, dietary needs, decorations, anything else" value={d.notes} onChange={(e) => set("notes", e.target.value)} />
                </label>
              </>
            )}

            {step === 2 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-semibold">Your name</span>
                  <input className={input} autoComplete="name" value={d.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} />
                  {errors.name && <span className="mt-1 block text-sm font-semibold text-terra-deep">{errors.name}</span>}
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold">Phone</span>
                  <input type="tel" className={input} autoComplete="tel" value={d.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!errors.phone} />
                  {errors.phone && <span className="mt-1 block text-sm font-semibold text-terra-deep">{errors.phone}</span>}
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold">Email</span>
                  <input type="email" className={input} autoComplete="email" value={d.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} />
                  {errors.email && <span className="mt-1 block text-sm font-semibold text-terra-deep">{errors.email}</span>}
                </label>
                <div className="rounded-xl bg-ivory p-4 text-sm text-ink/75 sm:col-span-2">
                  <span className="font-semibold text-ink">Your request: </span>
                  {d.occasion || "Event"} on {d.date ? new Date(d.date + "T12:00:00").toLocaleDateString("en-CA", { weekday: "short", month: "long", day: "numeric", year: "numeric" }) : "a date to confirm"}, {d.hall || "either hall"}, about {d.guests || "?"} guests
                  {d.addons.length ? `, with ${d.addons.join(", ").toLowerCase()}` : ""}.
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        {step > 0 ? (
          <button type="button" onClick={back} className="btn bg-ivory text-ink active:scale-95">
            Back
          </button>
        ) : (
          <span />
        )}
        {step < 2 ? (
          <button type="button" onClick={next} className="btn btn-ink active:scale-95">
            Continue
          </button>
        ) : (
          <button type="button" onClick={send} className="btn btn-gold active:scale-95">
            Send request
          </button>
        )}
      </div>
    </div>
  );
}
