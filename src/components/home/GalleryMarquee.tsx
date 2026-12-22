import Image from "@/components/ui/SiteImage";
import Link from "next/link";
import SectionHead from "../ui/SectionHead";
import Offscreen from "../ui/Offscreen";
import { wrapCls } from "@/lib/ui";

const rowA = ["/img/p/strip-row-1-photo-1.webp", "/img/p/strip-row-1-photo-2.webp", "/img/p/strip-row-1-photo-3.webp", "/img/p/strip-row-1-photo-4.webp", "/img/p/strip-row-1-photo-5.webp", "/img/p/strip-row-1-photo-6.webp", "/img/p/strip-row-1-photo-7.webp"];
const rowB = ["/img/p/strip-row-2-photo-1.webp", "/img/p/strip-row-2-photo-2.webp", "/img/p/strip-row-2-photo-3.webp", "/img/p/strip-row-2-photo-4.webp", "/img/p/strip-row-2-photo-5.webp", "/img/p/strip-row-2-photo-6.webp", "/img/p/strip-row-2-photo-7.webp"];

function Row({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  return (
    <div className="group flex overflow-hidden" aria-hidden>
      <div
        className="marquee-track flex w-max shrink-0 gap-4 pr-4 [animation:marquee_60s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:[animation:none]"
        style={{ animationDirection: reverse ? "reverse" : "normal" }}
      >
        {[...items, ...items].map((src, i) => (
          <div key={i} className={`relative h-[220px] shrink-0 overflow-hidden rounded-[1.4rem] md:h-[280px] ${i % 3 === 0 ? "w-[300px] md:w-[400px]" : "w-[220px] md:w-[280px]"}`}>
            <Image src={src} alt="" fill sizes="400px" className="object-cover transition-transform duration-700 hover:scale-110" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** A living wall of photos that drifts on its own and pauses under the pointer. */
export default function GalleryMarquee() {
  return (
    <section aria-labelledby="moments" className="overflow-hidden bg-ivory pb-14 pt-24 md:pb-16 md:pt-32">
      <div className={`${wrapCls} flex flex-wrap items-end justify-between gap-6`}>
        <SectionHead id="moments" deva="झलकियाँ" title="Moments from the mandir" />
        <Link href="/gallery" className="btn btn-ink">
          Open the gallery
        </Link>
      </div>
      <Offscreen className="mt-14 space-y-4">
        <Row items={rowA} />
        <Row items={rowB} reverse />
      </Offscreen>
    </section>
  );
}
