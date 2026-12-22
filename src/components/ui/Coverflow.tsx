"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, EffectCoverflow, Keyboard, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import Image from "./SiteImage";
import { isLite } from "@/lib/lite";

export type CoverflowSlide = { src: string; alt: string; caption?: string };

/** A swipeable 3D photo carousel (Swiper's coverflow effect), styled for the site. */
export default function Coverflow({ slides, label, tone = "dark" }: { slides: CoverflowSlide[]; label: string; tone?: "dark" | "light" }) {
  return (
    <div className={`coverflow coverflow-${tone}`} role="region" aria-label={label} aria-roledescription="carousel">
      <Swiper
        modules={[EffectCoverflow, Pagination, Keyboard, A11y]}
        effect="coverflow"
        grabCursor
        centeredSlides
        loop={slides.length > 4}
        slidesPerView="auto"
        keyboard={{ enabled: true, onlyInViewport: true }}
        pagination={{ clickable: true }}
        coverflowEffect={{ rotate: 32, stretch: 0, depth: 140, modifier: 1, slideShadows: !isLite() }}
        a11y={{ prevSlideMessage: "Previous photo", nextSlideMessage: "Next photo" }}
        className="!pb-14"
      >
        {slides.map((s, i) => (
          <SwiperSlide key={`${s.src}-${i}`} className="!w-[78vw] max-w-[440px] sm:!w-[440px]">
            <figure className="relative aspect-[4/3] overflow-hidden rounded-[1.4rem] bg-night-2">
              <Image src={s.src} alt={s.alt} fill sizes="440px" className="object-cover" />
              {s.caption && (
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/85 to-transparent px-5 pb-4 pt-10 text-base font-semibold text-ivory">
                  {s.caption}
                </figcaption>
              )}
            </figure>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
