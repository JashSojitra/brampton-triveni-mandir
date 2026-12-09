import Link from "next/link";
import { wrapCls } from "@/lib/ui";

export default function WorldTeaser() {
  return (
    <section aria-labelledby="world-teaser" className="bg-ivory pb-28">
      <div className={wrapCls}>
        <Link href="/world" className="group on-night relative block overflow-hidden rounded-[2.2rem] bg-night px-8 py-16 text-ivory md:px-16 md:py-24">
          <svg className="absolute inset-0 h-full w-full transition-transform duration-[1.6s] ease-[var(--ease-river)] group-hover:scale-110" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <defs>
              <radialGradient id="wt-glow" cx="72%" cy="50%" r="40%">
                <stop offset="0" stopColor="#f3dc8c" stopOpacity=".55" />
                <stop offset="1" stopColor="#0c2433" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1200" height="500" fill="url(#wt-glow)" />
            <path d="M560,-20 C640,120 760,180 860,250" stroke="#3e94b8" strokeWidth="5" fill="none" />
            <path d="M1220,60 C1080,140 960,190 860,250" stroke="#e6bc2e" strokeWidth="5" fill="none" />
            <path d="M700,520 C760,400 820,320 860,250" stroke="#8ca43e" strokeWidth="5" fill="none" />
            <circle cx="860" cy="250" r="14" fill="#f3dc8c" />
            <circle cx="860" cy="250" r="34" fill="none" stroke="#f3dc8c" strokeOpacity=".5" className="origin-[860px_250px] animate-ping" />
          </svg>
          <div className="relative max-w-xl">
            <p className="font-deva text-2xl text-gold" lang="hi">संगम लोक</p>
            <h2 id="world-teaser" className="font-display t-1 mt-2">
              Step into the Sangam world
            </h2>
            <p className="t-lede mt-5 text-ivory/80">An explorable 3D place where the three rivers meet beside the mandir. Wander the banks and follow the lights to every part of Triveni.</p>
            <span className="btn btn-gold mt-8">Enter the Sangam world</span>
          </div>
        </Link>
      </div>
    </section>
  );
}
