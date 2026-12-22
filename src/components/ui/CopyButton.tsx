"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useToast } from "./Toast";

/** Shows a value (like the e-transfer email) and copies it in one tap, with a visible confirmation. */
export default function CopyButton({ value, label, toastTitle = "Copied", light = false }: { value: string; label?: string; toastTitle?: string; light?: boolean }) {
  const [done, setDone] = useState(false);
  const toast = useToast();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      toast({ title: toastTitle, body: value });
      setTimeout(() => setDone(false), 2200);
    } catch {
      toast({ title: "Couldn't copy automatically", body: `Select and copy: ${value}`, tone: "error" });
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`group flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left font-semibold ring-1 transition-colors active:scale-[0.99] ${
        light ? "bg-white/8 text-gold-soft ring-ivory/15 hover:ring-gold/60" : "bg-sand text-ink ring-ink/10 hover:ring-terra/50"
      }`}
      aria-label={`Copy ${label ?? value}`}
    >
      {/* emails only ever break after the @, never mid-word */}
      <span className="min-w-0 text-[0.95rem] leading-snug sm:text-base">
        {value.includes("@") ? (
          <>
            {value.split("@")[0]}@<wbr />
            {value.split("@").slice(1).join("@")}
          </>
        ) : (
          <span className="break-all">{value}</span>
        )}
      </span>
      <span className={`relative grid h-8 min-w-[4.4rem] shrink-0 place-items-center overflow-hidden rounded-full px-3 text-xs ${done ? "bg-leaf text-ink" : light ? "bg-ivory/10 text-ivory" : "bg-ink text-ivory"}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={done ? "d" : "c"} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.2 }}>
            {done ? "Copied" : "Copy"}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
