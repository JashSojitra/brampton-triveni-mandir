"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { settings } from "@/content/site";

/** A small "Made by" tag in the bottom-left corner on larger screens; it links straight to LinkedIn.
 *  Phones skip it: the footer credit does that job there. */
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
      className="group fixed bottom-8 left-8 z-30 hidden items-center rounded-full bg-ivory/90 p-1.5 text-xs font-semibold text-ink/70 shadow-[0_8px_24px_-10px_rgba(12,36,51,.45)] ring-1 ring-ink/10 backdrop-blur transition-colors hover:bg-ink hover:text-ivory md:flex"
    >
      <span className="grid h-6 w-6 place-items-center rounded-full bg-[#0a66c2] text-white">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
          <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3v-11zm6.5 0h3.83v1.5h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13v5.43h-4v-4.81c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.89h-4v-11z" />
        </svg>
      </span>
      {/* just the icon until hovered, so it doesn't sit over the page */}
      <span className="max-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 group-hover:max-w-[8rem] group-hover:pl-2 group-hover:pr-2 group-focus-visible:max-w-[8rem] group-focus-visible:pl-2 group-focus-visible:pr-2">
        Made by {first}
      </span>
    </motion.a>
  );
}
