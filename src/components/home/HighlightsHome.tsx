"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import SectionHead from "../ui/SectionHead";
import Deva from "../ui/Deva";
import { wrapCls } from "@/lib/ui";
import { highlights } from "@/content/site";

const MotionLink = motion.create(Link);

function Card({ h, i }: { h: (typeof highlights)[number]; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [6, -6]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-8, 8]), { stiffness: 200, damping: 20 });
  const gx = useTransform(mx, (v) => v * 100);
  const gy = useTransform(my, (v) => v * 100);
  const glow = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, rgba(243,220,140,.22), transparent 60%)`;
  const sundarkand = i === 0;

  return (
    <motion.div style={{ perspective: 1000 }} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.8, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}>
      <MotionLink
        ref={ref}
        href={`/events#${h.key}`}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = ref.current!.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="group relative block h-[460px] overflow-hidden rounded-[2rem] bg-night text-ivory md:h-[580px]"
      >
        <Image src={h.image} alt="" fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-river)] group-hover:scale-110" />
        <div className={`absolute inset-0 ${sundarkand ? "bg-gradient-to-t from-night via-night/55 to-night/10" : "bg-gradient-to-t from-[#3d2a12] via-[#3d2a12]/50 to-transparent"}`} />
        {/* light that follows the pointer */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: glow }}
        />
        <div className="absolute inset-x-0 bottom-0 p-7 md:p-10 [transform:translateZ(40px)]">
          <span className="inline-flex rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink">{h.when}</span>
          <h3 className="font-display t-1 mt-4">{h.name}</h3>
          <p className="mt-2">
            <Deva hi={h.devanagari} light />
          </p>
          <p className="mt-4 max-w-md text-ivory/80">{h.body}</p>
          <span className="mt-6 inline-flex items-center gap-2 font-semibold text-gold-soft">
            <span className="link-underline">See dates and details</span>
            <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </div>
      </MotionLink>
    </motion.div>
  );
}

export default function HighlightsHome() {
  return (
    <section aria-labelledby="highlights" className="bg-ivory py-24 md:py-32">
      <div className={wrapCls}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead id="highlights" deva="कार्यक्रम" title="Come for the bhajans, stay for the bhojan" />
          <Link href="/events" className="btn btn-ink">
            All events
          </Link>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {highlights.map((h, i) => (
            <Card key={h.key} h={h} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
