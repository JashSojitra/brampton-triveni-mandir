import Image from "next/image";
import Link from "next/link";
import SectionHead from "../ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import { serviceLinks } from "@/content/site";

const span = [
  "md:col-span-7 md:row-span-2",
  "md:col-span-5",
  "md:col-span-5",
  "md:col-span-3",
  "md:col-span-3",
  "md:col-span-3",
  "md:col-span-3",
];

export default function ServicesHub() {
  return (
    <section aria-labelledby="services" className="bg-ivory py-28 md:py-36">
      <div className={wrapCls}>
        <SectionHead
          id="services"
          deva="सेवाएँ"
          title="How the mandir can serve you"
          lede="Halls, pujas, classes and guidance for every stage of life. Choose a service to see details and how to book."
        />
        <ul className="mt-16 grid auto-rows-[220px] gap-4 md:grid-cols-12 md:auto-rows-[230px]">
          {serviceLinks.map((s, i) => {
            const external = s.href.startsWith("tel:");
            const inner = (
              <>
                <Image src={s.image} alt="" fill sizes={i === 0 ? "(min-width: 768px) 55vw, 100vw" : "(min-width: 768px) 30vw, 100vw"} className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-river)] group-hover:scale-110" />
                <span className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/35 to-night/5 transition-opacity duration-500 group-hover:opacity-90" />
                <span className="relative flex h-full flex-col justify-end p-6 text-ivory md:p-7">
                  <span className={`font-display leading-tight ${i === 0 ? "t-1" : "text-[1.6rem]"}`}>{s.name}</span>
                  <span className="mt-1.5 max-w-sm text-[0.95rem] text-ivory/80">{s.note}</span>
                </span>
                <span className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-ivory text-ink transition-all duration-500 ease-[var(--ease-river)] group-hover:rotate-[-45deg] group-hover:bg-gold" aria-hidden>
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </>
            );
            const cls = "group relative block h-full overflow-hidden rounded-[1.6rem] bg-night";
            return (
              <li key={s.name} className={span[i]}>
                {external ? (
                  <a href={s.href} className={cls} aria-label={`${s.name}: call ${s.href.replace("tel:", "")} to book`}>
                    {inner}
                  </a>
                ) : (
                  <Link href={s.href} className={cls}>
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
