"use client";

import HeroFireworks from "@/components/home/HeroFireworks";
import { useRef, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "@/components/ui/SiteImage";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Magnetic from "../Magnetic";
import NewsletterDialog from "../NewsletterDialog";
import { settings } from "@/content/site";
import CssPetals from "../three/CssPetals";
import { isLite } from "@/lib/lite";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const Petals = dynamic(() => import("../three/Petals"), { ssr: false });

/*
  The approach. One aerial photo of the mandir, split into three depth layers:
    back   the sky and neighbourhood, with the mandir painted out
    mandir the building itself, cut out
    fore   the lawn, trees and fence nearest the camera
  Every layer lives on one "stage" that keeps the photo's aspect ratio, so positions are
  written as percentages of the original 1672 x 941 frame and never drift between screens.
  Scrolling flies through the arched Lakshmi mural window into the mandir.
*/

// the arched mural window, as fractions of the stage
const WIN = { cx: 0.591, cy: 0.608, w: 0.066, h: 0.136 };


export default function Opening() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);
  const [lite, setLite] = useState(true);
  const goWhatsOn = (e: React.MouseEvent) => {
    if (reduced) return; // plain jump for people who prefer less motion
    e.preventDefault();
    window.dispatchEvent(new Event("triveni:whats-on"));
  };
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setLite(isLite());
    const onReady = () => setReady(true);
    if ((window as unknown as { __trivReady?: boolean }).__trivReady) setReady(true);
    window.addEventListener("triveni:ready", onReady);
    return () => window.removeEventListener("triveni:ready", onReady);
  }, []);

  // entrance, after the preloader lifts
  useGSAP(
    () => {
      if (!ready) return;
      const q = gsap.utils.selector(root);
      const rivers = q<SVGPathElement>(".river");
      rivers.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: reduced ? 0 : len });
      });
      if (reduced) {
        gsap.set(q(".in"), { opacity: 1, y: 0 });
        return;
      }
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .fromTo(q(".layer-back"), { scale: 1.14 }, { scale: 1, duration: 2.6 }, 0)
        .fromTo(q(".layer-mandir"), isLite() ? { y: 60, opacity: 0 } : { y: 60, opacity: 0, filter: "blur(10px)" }, isLite() ? { y: 0, opacity: 1, duration: 2 } : { y: 0, opacity: 1, filter: "blur(0px)", clearProps: "filter", duration: 2 }, 0.15)
        .fromTo(q(".layer-fore"), { yPercent: 60 }, { yPercent: 0, duration: 2 }, 0.3)
        .fromTo(q(".giant > span"), { yPercent: 110 }, { yPercent: 0, duration: 1.6, stagger: 0.045 }, 0.35)
        .to(rivers, { strokeDashoffset: 0, duration: 2.6, ease: "power2.inOut", stagger: 0.15 }, 0.5)
        .fromTo(q(".in"), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.08 }, 1.0);
    },
    { scope: root, dependencies: [ready, reduced] },
  );

  // scroll: dolly into the mandir and through the window.
  // Only transforms, opacity and one screen-sized clip move, so phones can run it too.
  // One swipe or wheel flick plays the whole flight; scrolling back up to the top plays it in reverse.
  useGSAP(
    () => {
      if (reduced) return;
      const q = gsap.utils.selector(root);
      const portal = q<HTMLElement>(".portal")[0];
      const geom = () => {
        const s = stage.current!;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const w = s.offsetWidth;
        const h = s.offsetHeight;
        const r = s.getBoundingClientRect();
        const left = r.left;
        const top = r.top; // the stage's top edge in the sticky viewport
        return { cx: left + WIN.cx * w, cy: top + WIN.cy * h, w: WIN.w * w, h: WIN.h * h, vw, vh };
      };
      const S1 = 3.2;
      // the window's arch as a clip on a screen-sized layer: k = 0 the window as it sits, 1 = grown with the mandir, 2 = full screen
      const p = { k: 0 };
      const paint = () => {
        const g = geom();
        const k = p.k;
        let w: number, h: number, cx: number, cy: number, round: number;
        if (k <= 1) {
          const sc = 1 + (S1 - 1) * k;
          w = g.w * sc;
          h = g.h * sc;
          cx = g.cx;
          cy = g.cy;
          round = 1;
        } else {
          const t = k - 1;
          const e = t * t * (3 - 2 * t);
          const w1 = g.w * S1, h1 = g.h * S1;
          w = w1 + (g.vw * 1.02 - w1) * e;
          h = h1 + (g.vh * 1.6 - h1) * e;
          cx = g.cx + (g.vw / 2 - g.cx) * e;
          cy = g.cy + (g.vh * 0.72 - g.cy) * e; // the arch's top lifts off the top of the screen
          round = 1 - e * 0.35;
        }
        const top = cy - h / 2, left = cx - w / 2;
        const ins = (n: number) => `${n.toFixed(1)}px`;
        portal.style.clipPath = `inset(${ins(top)} ${ins(g.vw - left - w)} ${ins(g.vh - top - h)} ${ins(left)} round ${ins((w / 2) * round)} ${ins((w / 2) * round)} 0 0 / ${ins(h * 0.38 * round)} ${ins(h * 0.38 * round)} 0 0)`;
      };
      paint();

      // the flight itself is a plain timeline; whoever drives it (a glide, or a hand on the scrollbar) sets its progress
      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      tl.to(q(".copy-out"), { opacity: 0, y: -40, duration: 0.18 }, 0)
        .to(q(".giant-wrap"), { yPercent: -35, opacity: 0, duration: 0.4 }, 0)
        .to(q(".rivers"), { opacity: 0, duration: 0.3 }, 0)
        .to(q(".layer-back"), { scale: 1.35, duration: 0.5 }, 0)
        .to(q(".layer-mandir-scale"), { scale: S1, duration: 0.42, ease: "power1.in" }, 0)
        .to(q(".layer-fore"), { scale: 2.6, yPercent: 30, opacity: 0, duration: 0.4 }, 0)
        .fromTo(portal, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.06)
        .to(p, { k: 1, duration: 0.42, ease: "power1.in", onUpdate: paint }, 0)
        .to(p, { k: 2, duration: 0.26, ease: "power2.inOut", onUpdate: paint }, 0.42)
        .fromTo(q(".portal img"), { scale: 1.6 }, { scale: 1.05, duration: 0.95 }, 0)
        .to(q(".layer-mandir"), { opacity: 0, duration: 0.1 }, 0.7);

      const end = () => root.current!.offsetHeight - window.innerHeight;
      let gliding = false;
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        invalidateOnRefresh: true,
        onRefresh: paint,
        // scrollbar, keyboard or anything else that moves the page: follow it exactly
        onUpdate: (self) => {
          if (!gliding) tl.progress(self.progress);
        },
      });

      // One gesture plays it through. The very first swipe or wheel flick at the top is caught
      // before the page moves (so there's no finger momentum to fight), then one smooth tween
      // drives the flight and the scroll together.
      const html = document.documentElement;
      const lenis = () => (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
      const block = (e: Event) => {
        if (gliding && e.cancelable) e.preventDefault();
      };
      const glide = (to: 0 | 1, then?: () => void) => {
        if (gliding) return;
        gliding = true;
        lenis()?.stop();
        html.style.overflow = "hidden";
        const from = tl.progress();
        const o = { t: from };
        const e = end();
        gsap.to(o, {
          t: to,
          duration: 1.6 * Math.max(0.35, Math.abs(to - from)),
          ease: "power2.inOut",
          onUpdate: () => {
            tl.progress(o.t);
            window.scrollTo(0, o.t * e);
          },
          onComplete: () => {
            html.style.overflow = "";
            lenis()?.start();
            // a short grace so the last swipe's tail doesn't start the reverse
            setTimeout(() => (gliding = false), 250);
            then?.();
          },
        });
      };

      let touchY = 0;
      const atTop = () => window.scrollY < 4;
      const inside = () => window.scrollY > 4 && window.scrollY < end() - 4;
      const onWheel = (e: WheelEvent) => {
        if (gliding) return block(e);
        if (atTop() && e.deltaY > 0) {
          e.preventDefault();
          glide(1);
        }
      };
      const onTouchStart = (e: TouchEvent) => (touchY = e.touches[0].clientY);
      const onTouchMove = (e: TouchEvent) => {
        if (gliding) return block(e);
        const dy = touchY - e.touches[0].clientY; // > 0: finger moving up, page would scroll down
        if (atTop() && dy > 6) {
          e.preventDefault();
          glide(1);
        }
      };
      const onKey = (e: KeyboardEvent) => {
        if (!atTop() || gliding) return;
        if (["ArrowDown", "PageDown", " ", "Spacebar"].includes(e.key)) {
          e.preventDefault();
          glide(1);
        }
      };
      // coming back up into the opening: play it in reverse to the very top
      let lastY = window.scrollY;
      const onScroll = () => {
        const y = window.scrollY;
        if (!gliding && inside() && y < lastY) glide(0);
        lastY = y;
      };
      // the hero's "See what's on" button: fly through the window, then glide on down to the flyers
      const scrollTo = (y: number) => {
        const o = { y: window.scrollY };
        gsap.to(o, { y, duration: 1.1, ease: "power2.inOut", onUpdate: () => window.scrollTo(0, o.y) });
      };
      const toWhatsOn = () => {
        const target = document.getElementById("whats-on");
        const y = target ? target.getBoundingClientRect().top + window.scrollY - 72 : end();
        if (atTop()) glide(1, () => scrollTo(y));
        else if (!gliding) scrollTo(y);
      };
      window.addEventListener("triveni:whats-on", toWhatsOn);
      window.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("keydown", onKey);
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        st.kill();
        window.removeEventListener("triveni:whats-on", toWhatsOn);
        window.removeEventListener("wheel", onWheel);
        window.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("scroll", onScroll);
        html.style.overflow = "";
      };
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <section ref={root} aria-label="Welcome" className="on-night relative h-[200svh] bg-[#0b2232] text-ivory">
      <div className="grain sticky top-0 h-[100svh] overflow-hidden">
        {/* the stage keeps the photo's proportions and sits on the bottom edge */}
        <div ref={stage} className="absolute bottom-0 left-1/2 aspect-[1672/941] w-[max(100vw,177.7svh)] -translate-x-1/2 [container-type:inline-size] max-md:portrait:bottom-auto max-md:portrait:top-[max(76px,11svh)] max-md:portrait:w-[205vw]">
          <div className="layer-back absolute inset-0 origin-[59%_61%]">
            <Image src="/img/approach/back.webp" alt="" fill priority sizes="100vw" className="object-cover" />
          </div>
          {/* on phones the stage starts partway down; melt its top edge into the night sky */}
          <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-[30%] scrim-down scrim-hero max-md:portrait:block" />
          {/* dusk wash over the sky so the light type reads */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,24,36,.8)_0%,rgba(12,36,51,.4)_30%,rgba(12,36,51,0)_52%)]" />
          {/* New Year 2027: fireworks behind the mandir for the first week */}
          <HeroFireworks />

          <svg className="rivers pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1672 941" aria-hidden>
            <path className="river" d="M-40,140 C220,120 420,250 640,250 C800,250 900,270 978,312" fill="none" stroke="#3e94b8" strokeWidth="3.2" strokeLinecap="round" />
            <path className="river" d="M760,-40 C800,60 880,120 920,190 C950,240 965,280 978,312" fill="none" stroke="#8ca43e" strokeWidth="3.2" strokeLinecap="round" />
            <path className="river" d="M1712,170 C1480,170 1320,250 1180,270 C1080,284 1020,296 978,312" fill="none" stroke="#e6bc2e" strokeWidth="3.2" strokeLinecap="round" />
          </svg>

          {/* the name sits behind the shikharas */}
          <div className="giant-wrap absolute inset-x-0 bottom-[49.5%] text-center max-md:portrait:bottom-[59%]">
            <p className="in mb-[0.6cqw] text-[max(14px,1.15cqw)] font-semibold tracking-[0.02em] text-ivory/85">
              Brampton <span className="font-deva ml-2 text-gold-soft" lang="hi">{settings.devanagari}</span>
            </p>
            <h1 className="font-display leading-[0.8]">
              <span className="sr-only">Brampton Triveni Mandir and Community Centre</span>
              <span aria-hidden className="giant inline-flex overflow-hidden pb-[0.04em] text-[min(15cqw,21vw)] font-[900] tracking-[-0.045em] text-ivory">
                {"TRIVENI".split("").map((c, i) => (
                  <span key={i} className="inline-block">
                    {c}
                  </span>
                ))}
              </span>
            </h1>
          </div>

          <div className="layer-mandir absolute left-[31.82%] top-[31.88%] h-[47.61%] w-[40.19%]">
            <div className="layer-mandir-scale absolute inset-0" style={{ transformOrigin: "67.9% 60.7%" }}>
              <Image src="/img/approach/mandir.webp" alt="" fill priority sizes="45vw" className="object-contain" />
            </div>
          </div>
        </div>

        {!reduced && (lite ? <CssPetals /> : <Petals />)}

        <div className="pointer-events-none absolute bottom-0 left-1/2 aspect-[1672/941] w-[max(100vw,177.7svh)] -translate-x-1/2 max-md:portrait:bottom-auto max-md:portrait:top-[max(76px,11svh)] max-md:portrait:w-[205vw]">
          <div className="layer-fore absolute left-0 top-[81.83%] h-[18.17%] w-full origin-bottom">
            <Image src="/img/approach/fore.webp" alt="" fill sizes="100vw" className="object-cover" />
          </div>
          <div className="absolute inset-x-0 bottom-0 hidden h-[24%] scrim-up scrim-hero max-md:portrait:block" />
        </div>

        {/* the window into the mandir */}
        <div className="portal absolute inset-0 overflow-hidden opacity-0" style={{ clipPath: "inset(50%)" }} aria-hidden>
          <Image src="/img/p/opening-hall-kirtan.webp" alt="" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-night/10" />
        </div>

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgba(7,24,36,.55)_100%)]" />
        <div className="copy-out pointer-events-none absolute inset-x-0 bottom-0 h-[42%] scrim-up [--scrim-a:1] max-md:portrait:h-[50%]" />
        <div className="copy-out pointer-events-none absolute bottom-0 left-0 h-[70%] w-[70%] bg-[radial-gradient(70%_70%_at_0%_100%,rgba(7,24,36,.75),transparent)] max-md:portrait:hidden" />

        {/* one slim bar along the bottom: it never reaches the title, whatever the screen shape */}
        <div className="copy-out absolute inset-x-0 bottom-0 z-10">
          {/* on phones the bottom action bar sits over this corner, so the copy clears it */}
          <div className="mx-auto flex max-w-[92rem] flex-col gap-5 px-5 pb-[6.5rem] md:flex-row md:items-end md:justify-between md:px-8 md:pb-8">
            <p className="in max-w-[27rem] text-base leading-snug text-ivory md:text-lg [text-shadow:0_2px_18px_rgba(7,24,36,.85)]">
              <span className="font-semibold">A Hindu mandir and community centre in Brampton.</span>{" "}
              <span className="text-ivory/85">Open every day, 8 am to 9 pm.</span>
            </p>
            <a href="#whats-on" onClick={goWhatsOn} className="in hidden shrink-0 items-center gap-3 self-center rounded-full py-2 pl-2 pr-4 text-sm font-semibold text-ivory/90 transition-colors hover:text-gold lg:flex">
              <span className="grid h-9 w-6 shrink-0 justify-center rounded-full pt-1.5 ring-1 ring-ivory/60" aria-hidden>
                <span className="block h-2 w-1 animate-[wheel_1.6s_ease-in-out_infinite] rounded-full bg-gold" />
              </span>
              <span className="leading-tight">
                Scroll for events,
                <br />
                classes and announcements
              </span>
            </a>
            <div className="in flex flex-wrap items-center gap-2.5">
              <Magnetic>
                <Link href="/halls#request" className="btn btn-gold">
                  Book a Hall
                </Link>
              </Magnetic>
              <Magnetic>
                <NewsletterDialog className="btn bg-ivory text-ink hover:bg-white" />
              </Magnetic>
              <Magnetic>
                <Link href="/visit" className="btn btn-ghost-light bg-night/30 backdrop-blur-sm">
                  Plan your visit
                </Link>
              </Magnetic>
            </div>
            <a href="#whats-on" onClick={goWhatsOn} className="in -mt-1 flex w-fit items-center gap-2.5 rounded-full bg-night/35 py-2 pl-2 pr-4 text-sm font-semibold text-ivory ring-1 ring-ivory/30 lg:hidden">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-gold text-ink" aria-hidden>
                <svg viewBox="0 0 24 24" className="h-4 w-4 animate-bounce" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M6 13l6 6 6-6" />
                </svg>
              </span>
              See events, classes and announcements
            </a>
          </div>
        </div>


      </div>
    </section>
  );
}
