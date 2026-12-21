"use client";

import Image from "@/components/ui/SiteImage";
import { HoverTransition, type HoverTransitionDirection } from "@/components/ui/HoverTransition";
import { useTimers } from "@/components/TimerSettings";
import { fmtRange } from "@/content/timers";
import { weeklyKatha } from "@/content/site";

// each katha keeps its own colour: Bhagwat yellow, Shiv blue, Ramayan red
const faces: Record<string, { tone: string; accent: string; dir: string }> = {
  Sunday: { tone: "bg-gold text-ink", accent: "text-terra-deep", dir: "bottom-left" },
  Monday: { tone: "bg-ganga-deep text-ivory", accent: "text-gold-soft", dir: "bottom" },
  Tuesday: { tone: "bg-terra-deep text-ivory", accent: "text-gold-soft", dir: "bottom-right" },
};

/** Times come from the dashboard's Timers page, so a change there shows here too. */
export function useKathaTimes() {
  const { weekly } = useTimers();
  return weeklyKatha.map((k) => {
    const slot = weekly.find((w) => w.dow === k.dow && w.title.toLowerCase() === k.program.toLowerCase());
    if (!slot) return { ...k, paused: false };
    return { ...k, time: fmtRange(slot.start, slot.end), paused: !slot.on };
  });
}

export default function KathaCards({ className = "" }: { className?: string }) {
  const list = useKathaTimes();
  return (
    <ul className={`grid gap-5 md:grid-cols-3 ${className}`}>
      {list.map((k) => {
        const f = faces[k.day] ?? faces.Monday;
        return (
          <li key={k.day}>
            <HoverTransition
              effect="ripple"
              direction={f.dir as HoverTransitionDirection}
              duration={0.8}
              label={`${k.name}, every ${k.day}, ${k.time}`}
              className="aspect-[4/5] cursor-pointer rounded-[1.8rem] md:aspect-[3/4]"
              defaultComponent={
                <div className="relative h-full w-full bg-night">
                  <Image src={k.image} alt="" fill sizes="(min-width: 768px) 30vw, 92vw" className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-night via-night/35 to-transparent" />
                  <span className="absolute left-5 top-5 rounded-full bg-ivory/95 px-3 py-1 text-sm font-bold text-ink">Every {k.day}</span>
                  <div className="absolute inset-x-0 bottom-0 p-6 text-ivory">
                    <p className="font-deva text-2xl leading-tight text-gold-soft" lang="hi">{k.devanagari}</p>
                    <h3 className="font-display mt-1 text-[1.75rem] leading-tight">{k.name}</h3>
                    <p className="mt-2 text-lg font-semibold">{k.paused ? "On a break for now" : k.time}</p>
                    <p className="sr-only">{k.note}</p>
                  </div>
                </div>
              }
              hoverComponent={
                <div className={`flex h-full w-full flex-col justify-between p-6 md:p-7 ${f.tone}`}>
                  <p className={`text-sm font-bold ${f.accent}`}>Every {k.day}</p>
                  <div>
                    <p className={`font-deva text-3xl leading-tight md:text-4xl ${f.accent}`} lang="hi">{k.devanagari}</p>
                    <p className="font-display mt-2 text-[1.75rem] leading-tight">{k.name}</p>
                    <p className="mt-3 text-base leading-relaxed opacity-90 md:text-lg">{k.note}</p>
                  </div>
                  <div className="border-t border-current/20 pt-4">
                    <p className="text-2xl font-semibold">{k.paused ? "On a break for now" : k.time}</p>
                    <p className="mt-1 text-base opacity-80">Everyone is welcome. Bhojan after aarti.</p>
                  </div>
                </div>
              }
            />
          </li>
        );
      })}
    </ul>
  );
}
