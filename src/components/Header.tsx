"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import Logo from "./Logo";
import Magnetic from "./Magnetic";
import { nav, settings } from "@/content/site";

export function Bell({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v1.5M6.5 16.5h11l-1.3-2.2V10a4.2 4.2 0 0 0-8.4 0v4.3z" />
      <path d="M10.4 19a1.7 1.7 0 0 0 3.2 0" />
    </svg>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  // every page opens on a dark band, so the header starts transparent everywhere
  const darkTop = true;

  // The header stays put. It only eases from transparent to solid once you're past the opening band,
  // with a gap between the two thresholds so it can't flicker back and forth on small scrolls.
  useEffect(() => {
    let isSolid = false;
    const onScroll = () => {
      const y = window.scrollY;
      const at = window.innerHeight * (pathname === "/" ? 0.85 : 0.55);
      const next = isSolid ? y > at - 60 : y > at + 20;
      if (next !== isSolid) {
        isSolid = next;
        setSolid(next || !darkTop);
      }
    };
    setSolid(!darkTop);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [darkTop, pathname]);

  useEffect(() => setOpen(false), [pathname]);

  const light = !solid;

  return (
    <>
      <header
        data-chrome
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 ease-[var(--ease-river)] ${solid ? "header-solid bg-ivory/85 shadow-[0_1px_0_rgb(59_42_34/0.08)] backdrop-blur-md" : "bg-transparent"} ${light ? "on-night" : ""}`}
      >
        <div className="mx-auto flex h-[72px] max-w-[88rem] items-center justify-between gap-6 px-5 md:px-8">
          <Logo light={light} />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                <li key={item.label} className="group relative">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative isolate block whitespace-nowrap rounded-full px-2 py-2 text-[15px] font-semibold transition-colors xl:px-3 xl:text-base ${
                      light ? (active ? "text-ink" : "text-ivory/90 hover:text-gold") : active ? "text-ivory" : "text-ink/85 hover:text-terra-deep"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className={`absolute inset-0 -z-10 rounded-full ${light ? "bg-ivory" : "bg-ink"}`}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    {item.label}
                  </Link>
                  <span
                    className={`pointer-events-none absolute left-1/2 top-full w-max -translate-x-1/2 translate-y-1 rounded-md px-2.5 py-1 text-xs opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 ${
                      light ? "bg-ivory text-ink" : "bg-ink text-ivory"
                    }`}
                  >
                    {item.hint}
                  </span>
                </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Magnetic>
              <Link href="/halls#request" className={`btn hidden whitespace-nowrap !py-2.5 sm:inline-flex lg:hidden xl:inline-flex ${light ? "btn-ghost-light" : "btn-ink"}`}>
                Book a Hall
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/get-involved#donate" className="btn btn-gold group !gap-2 !px-4 !py-2 !text-sm sm:!gap-[0.6rem] sm:!px-[1.4rem] sm:!py-2.5 sm:!text-base">
                <Bell className="h-4 w-4 origin-top transition-transform group-hover:animate-[swing_0.9s_ease-in-out] max-[380px]:hidden" />
                Donate
              </Link>
            </Magnetic>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
              className={`ml-1 grid h-11 w-11 place-items-center rounded-full lg:hidden ${light && !open ? "text-ivory" : "text-ink"}`}
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span className="relative block h-3 w-6">
                <span className={`absolute left-0 top-0 h-[2px] w-6 rounded bg-current transition-transform ${open ? "translate-y-[5px] rotate-45" : ""}`} />
                <span className={`absolute bottom-0 left-0 h-[2px] w-6 rounded bg-current transition-transform ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: "circle(0% at 92% 36px)" }}
            animate={{ clipPath: "circle(150% at 92% 36px)" }}
            exit={{ clipPath: "circle(0% at 92% 36px)" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 overflow-y-auto bg-ivory px-6 pb-32 pt-24 lg:hidden"
          >
            <ul className="space-y-1">
              {nav.map((item, i) => (
                <motion.li key={item.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05 }}>
                  <Link href={item.href} onClick={() => setOpen(false)} className="block border-b border-ink/10 py-4">
                    <span className="font-display t-2 block">{item.label}</span>
                    <span className="text-sm text-ink/65">{item.hint}</span>
                  </Link>
                </motion.li>
              ))}
            </ul>
            <Link href="/halls#request" onClick={() => setOpen(false)} className="btn btn-ink mt-8">
              Book a Hall
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
