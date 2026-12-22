"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { settings } from "@/content/site";

/** A small "Made by" credit in the bottom-left corner that links straight to LinkedIn.
 *  Larger screens get the "Made by" pill; phones get just the namaste badge, above the bottom bar. */
export default function MadeBy() {
  const pathname = usePathname();
  const [overHero, setOverHero] = useState(true);
  // the home hero has its own text in that corner, so wait until it's scrolled past
  useEffect(() => {
    const check = () => setOverHero(window.scrollY < window.innerHeight * 1.5);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  // the footer carries the same credit, so step aside once it's on screen
  const [footer, setFooter] = useState(false);
  useEffect(() => {
    const el = document.querySelector("footer");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setFooter(e.isIntersecting), { rootMargin: "0px 0px -80px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [pathname]);
  const hidden = (pathname === "/" && overHero) || footer;
  const first = settings.developer.name.split(" ")[0];

  return (
    <motion.a
      href={settings.developer.linkedin}
      target="_blank"
      rel="noreferrer"
      data-chrome
      aria-label={`Made by ${settings.developer.name}, on LinkedIn`}
      initial={false}
      animate={hidden ? { opacity: 0, y: 12, pointerEvents: "none" } : { opacity: 1, y: 0, pointerEvents: "auto" }}
      className="group fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] left-3 z-30 grid h-10 w-10 place-items-center rounded-full bg-ivory/95 text-sm font-semibold text-ink/75 shadow-[0_8px_24px_-10px_rgba(12,36,51,.45)] ring-1 ring-ink/10 backdrop-blur transition-colors hover:bg-ink hover:text-ivory md:bottom-8 md:left-8 md:flex md:h-auto md:w-auto md:items-center md:gap-2 md:py-2 md:pl-4 md:pr-3"
    >
      <span className="hidden md:inline">Made by {first}</span>
      {/* folded hands, namaste (hands-praying from Phosphor Icons, MIT licence) */}
      <svg viewBox="0 0 256 256" className="h-5 w-5 text-terra-deep transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 group-hover:text-gold" fill="currentColor" aria-hidden>
        <path d="M235.32,180l-36.24-36.25L162.62,23.46A21.76,21.76,0,0,0,128,12.93,21.76,21.76,0,0,0,93.38,23.46L56.92,143.76,20.68,180a16,16,0,0,0,0,22.62l32.69,32.69a16,16,0,0,0,22.63,0L124.28,187a40.68,40.68,0,0,0,3.72-4.29,40.68,40.68,0,0,0,3.72,4.29L180,235.32a16,16,0,0,0,22.63,0l32.69-32.69A16,16,0,0,0,235.32,180ZM64.68,224,32,191.32l12.69-12.69,32.69,32.69ZM120,158.75a23.85,23.85,0,0,1-7,17L88.68,200,56,167.32l13.65-13.66a8,8,0,0,0,2-3.34l37-122.22A5.78,5.78,0,0,1,120,29.78Zm23,17a23.85,23.85,0,0,1-7-17v-129a5.78,5.78,0,0,1,11.31-1.68l37,122.22a8,8,0,0,0,2,3.34l14.49,14.49-33.4,32ZM191.32,224l-12.56-12.57,33.39-32L224,191.32Z" />
      </svg>
    </motion.a>
  );
}
