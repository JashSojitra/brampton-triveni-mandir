"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export const STAFF_KEY = "mandir-staff";

/** Signed-in dashboard: remember this browser belongs to staff, so the site can show a shortcut back. */
export function StaffMark() {
  useEffect(() => {
    try {
      localStorage.setItem(STAFF_KEY, "1");
    } catch {}
  }, []);
  return null;
}

/** A "Dashboard" button on the public site, only on browsers that have signed in to the dashboard. */
export default function StaffShortcut() {
  const [staff, setStaff] = useState(false);
  useEffect(() => {
    try {
      setStaff(localStorage.getItem(STAFF_KEY) === "1");
    } catch {}
  }, []);
  if (!staff) return null;
  return (
    <Link
      href="/admin"
      prefetch={false}
      data-chrome
      className="fixed bottom-[calc(9.25rem+env(safe-area-inset-bottom))] left-3 z-30 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-ivory shadow-[0_8px_24px_-10px_rgba(12,36,51,.6)] ring-1 ring-ivory/10 transition-colors hover:bg-gold hover:text-ink md:bottom-24 md:left-8"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" />
      </svg>
      Dashboard
    </Link>
  );
}
