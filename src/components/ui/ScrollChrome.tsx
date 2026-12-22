"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";

/** A thin gold reading bar at the top, and a back-to-top button whose ring fills as you scroll. */
export default function ScrollChrome() {
  const { scrollYProgress } = useScroll();
  const width = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  const [show, setShow] = useState(false);

  // appears once the page is well under way, and never over the home hero (it has its own buttons in that corner)
  useEffect(() => scrollYProgress.on("change", (v) => setShow(v > 0.12 && window.scrollY > window.innerHeight * 1.5)), [scrollYProgress]);

  const toTop = () => {
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number) => void } }).__lenis;
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <motion.div data-chrome aria-hidden className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-ganga via-gold to-leaf" style={{ scaleX: width }} />
      <AnimatePresence>
        {show && (
          <motion.button
            type="button"
            onClick={toTop}
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 20 }}
            whileTap={{ scale: 0.9 }}
            data-chrome
            className="fixed bottom-[9.5rem] right-4 z-40 hidden h-12 w-12 md:grid place-items-center rounded-full bg-ivory text-ink shadow-[0_10px_30px_rgba(12,36,51,.25)] md:bottom-[6.5rem] md:right-8"
            aria-label="Back to top"
          >
            <svg viewBox="0 0 48 48" className="absolute inset-0 h-12 w-12 -rotate-90" aria-hidden>
              <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="2.5" />
              <motion.circle cx="24" cy="24" r="21" fill="none" stroke="#e6bc2e" strokeWidth="2.5" strokeLinecap="round" style={{ pathLength: scrollYProgress }} />
            </svg>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
