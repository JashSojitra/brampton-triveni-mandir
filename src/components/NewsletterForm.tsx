"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { settings } from "@/content/site";
import { useToast } from "./ui/Toast";

type State = "idle" | "loading" | "done" | "not-configured" | "error";

function Burst() {
  // little gold sparks fly out when someone subscribes
  return (
    <span className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden>
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute h-1.5 w-1.5 rounded-full bg-gold"
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(a) * 46, y: Math.sin(a) * 46, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        );
      })}
    </span>
  );
}

/** Newsletter signup with clear states: sending, subscribed, or a helpful way forward.
 *  list="bhajan" signs people up for Bhajan Jam alerts instead, and asks for a first name. */
export default function NewsletterForm({ light = true, compact = false, list = "newsletter" }: { light?: boolean; compact?: boolean; list?: "newsletter" | "bhajan" }) {
  const bhajan = list === "bhajan";
  const [name, setName] = useState("");
  const [state, setState] = useState<State>("idle");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const toast = useToast();

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Enter an email address like name@example.com");
      return;
    }
    setError("");
    setState("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name: bhajan ? name : undefined, list, company: fd.get("company") }),
      });
      const json = (await res.json()) as { ok: boolean; reason?: string };
      if (json.ok) {
        setState("done");
        toast({ title: "Almost there", body: "Check your inbox and confirm your subscription." });
      } else if (json.reason === "not-configured") setState("not-configured");
      else if (json.reason === "invalid") {
        setState("idle");
        setError("That email doesn't look right. Check it and try again.");
      } else setState("error");
    } catch {
      setState("error");
    }
  };

  const field = light ? "bg-white/8 text-ivory placeholder:text-ivory/45 ring-ivory/20 focus:ring-gold" : "bg-ivory text-ink placeholder:text-ink/40 ring-ink/15 focus:ring-terra";

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {state === "done" ? (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative flex items-center gap-3 rounded-2xl bg-leaf/20 px-4 py-4">
            <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold text-ink">
              <Burst />
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <motion.path d="M5 12.5l4.2 4.2L19 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
              </svg>
            </span>
            <p className="text-sm">
              <span className="block font-semibold">You&apos;re nearly subscribed</span>
              We sent a confirmation link to {email}. {bhajan ? "Open it and you\u2019ll hear about every Bhajan Jam." : "Open it to start receiving the newsletter."}
            </p>
          </motion.div>
        ) : state === "not-configured" ? (
          <motion.div key="nc" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-white/8 p-4 text-sm ring-1 ring-ivory/15">
            <p className="font-semibold">Online signup opens soon</p>
            <p className="mt-1 opacity-75">Until then, get every update on the mandir&apos;s WhatsApp channel.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={settings.social.whatsapp} target="_blank" rel="noreferrer" className="btn btn-gold !py-2 text-sm">
                Join on WhatsApp
              </a>
              <button type="button" onClick={() => setState("idle")} className="btn btn-ghost-light !py-2 text-sm">
                Back
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {bhajan && (
              <>
                <label htmlFor="bj-name" className="mb-2 block text-sm font-semibold">Your first name</label>
                <input
                  id="bj-name"
                  type="text"
                  autoComplete="given-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="First name"
                  maxLength={80}
                  className={`mb-4 w-full rounded-full px-4 py-3 outline-none ring-1 transition-shadow focus:ring-2 ${field}`}
                />
              </>
            )}
            <label htmlFor={bhajan ? "bj-email" : "nl-email"} className={compact ? "sr-only" : "mb-2 block text-sm font-semibold"}>
              {bhajan ? "Your email" : "Get the newsletter, twice a month"}
            </label>
            <div className="flex gap-2">
              <input
                id={bhajan ? "bj-email" : "nl-email"}
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-invalid={!!error}
                aria-describedby={error ? "nl-error" : undefined}
                className={`min-w-0 flex-1 rounded-full px-4 py-3 outline-none ring-1 transition-shadow focus:ring-2 ${field}`}
              />
              {/* honeypot */}
              <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
              <button type="submit" disabled={state === "loading"} className="btn btn-gold shrink-0 active:scale-95 disabled:opacity-80">
                {state === "loading" ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" aria-hidden />
                    <span className="sr-only">Subscribing</span>
                  </>
                ) : bhajan ? (
                  "Notify me"
                ) : (
                  "Subscribe"
                )}
              </button>
            </div>
            <AnimatePresence>
              {(error || state === "error") && (
                <motion.p id="nl-error" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto", x: [0, -6, 6, -3, 0] }} exit={{ opacity: 0, height: 0 }} className={`mt-2 text-sm font-semibold ${light ? "text-[#f2a58e]" : "text-terra-deep"}`}>
                  {error || "Something went wrong on our side. Please try again in a minute."}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
