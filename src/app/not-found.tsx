import Link from "next/link";
import Image from "@/components/ui/SiteImage";
import Deva from "@/components/ui/Deva";
import { nav } from "@/content/site";

export default function NotFound() {
  return (
    <section className="on-night grain relative flex min-h-[100svh] items-center overflow-hidden bg-night px-5 pb-24 pt-32 text-ivory md:px-8">
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-60" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <path d="M-40,200 C300,160 520,380 760,420" fill="none" stroke="#3e94b8" strokeWidth="3" />
        <path d="M600,-40 C640,160 700,320 760,420" fill="none" stroke="#8ca43e" strokeWidth="3" />
        <path d="M1480,240 C1200,260 940,360 760,420" fill="none" stroke="#e6bc2e" strokeWidth="3" />
        <path d="M760,420 C790,560 700,700 820,940" fill="none" stroke="#e6bc2e" strokeOpacity=".5" strokeWidth="3" strokeDasharray="6 10" />
      </svg>
      <div className="relative mx-auto w-full max-w-3xl text-center">
        <Image src="/img/seal-white.png" alt="" width={96} height={96} className="mx-auto h-24 w-24" />
        <p className="mt-6">
          <Deva hi="मार्ग भटक गए" en="lost your way" light />
        </p>
        <h1 className="font-display t-hero mt-3">This path doesn&apos;t lead anywhere</h1>
        <p className="t-lede mx-auto mt-6 max-w-xl text-ivory/80">The page may have moved when the site was rebuilt. Pick where you were headed, or start from the home page.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-gold">
            Go to the home page
          </Link>
          <Link href="/visit" className="btn btn-ghost-light">
            Hours and directions
          </Link>
        </div>
        <ul className="mt-12 flex flex-wrap justify-center gap-2">
          {nav.map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="block rounded-full bg-white/[0.06] px-4 py-2 text-sm font-semibold ring-1 ring-ivory/15 transition-colors hover:bg-gold hover:text-ink">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
