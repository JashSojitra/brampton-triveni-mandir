"use client";

import { createContext, useContext } from "react";
import { defaultTimers, type TimerSettings } from "@/content/timers";

const Ctx = createContext<TimerSettings>(defaultTimers);

/** Hands the timer settings from /admin/timers to every clock on the page. */
export function TimerProvider({ value, children }: { value: TimerSettings; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useTimers = () => useContext(Ctx);
