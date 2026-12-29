import Image from "@/components/ui/SiteImage";
import SectionHead from "../ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import ArchPhoto from "../ui/ArchPhoto";
import { leaders } from "@/content/site";

const sangams = [
  {
    place: "Prayag, India",
    rivers: "Ganga, Yamuna and Saraswati",
    text: "Triveni is the sangam at Prayag, where three sacred rivers meet. Pilgrims call it the king of all tirthas and come to bathe there, above all in the month of Maagh.",
    image: "/img/p/sangams-prayag-india.webp",
    alt: "Sunrise over the water at the Triveni Sangam in Prayag",
  },
  {
    place: "Bartica, Guyana",
    rivers: "Essequibo, Cuyuni and Mazaruni",
    text: "Our founders lived at a sangam of their own in Bartica, where three great rivers of Guyana join. Devoted to Ganga Mata, they carried the name Triveni with them.",
    image: "/img/p/sangams-bartica-guyana.webp",
    alt: "Evening sky over the wide river at Bartica, Guyana",
  },
  {
    place: "Brampton, Canada",
    rivers: "Families, faith and seva",
    text: "In Brampton the sangam is a community. Families from many homelands gather here every week to pray, learn and serve together.",
    image: "/img/p/sangams-brampton-canada.webp",
    alt: "A full mandir hall during a festival program",
  },
];

export default function Story() {
  return (
    <section aria-labelledby="story" className="bg-ivory py-28 md:py-40">
      <div className={wrapCls}>
        <SectionHead
          id="story"
          deva="त्रिवेणी संगम"
          title="One Name, Three Sangams"
          lede="Triveni means the meeting of three rivers. Our story crosses three of them, from India to Guyana to Brampton."
        />

        <ol className="mt-20 space-y-24 md:space-y-32">
          {sangams.map((s, i) => (
            <li key={s.place} className={`grid items-center gap-10 md:grid-cols-12 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
              <ArchPhoto src={s.image} alt={s.alt} className={`aspect-[4/5] w-full md:col-span-5 ${i % 2 ? "md:col-start-8" : ""}`} />
              <div className={`md:col-span-6 ${i % 2 ? "md:col-start-1 md:row-start-1" : "md:col-start-7"}`}>
                <p className="font-display text-lg text-terra">The {["first", "second", "third"][i]} sangam</p>
                <h3 className="font-display t-1 mt-2">{s.place}</h3>
                <p className="mt-3 text-lg font-semibold text-ganga-deep">{s.rivers}</p>
                <p className="t-lede measure mt-5 text-ink/80">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-32">
          <h3 data-sangam className="font-display t-2">Our Spiritual Leaders</h3>
          <div className="mt-10 grid items-stretch gap-6 sm:grid-cols-2 md:max-w-5xl md:gap-8">
            {leaders.map((l) => (
              <figure key={l.name} className="group flex h-full flex-col overflow-hidden rounded-[2rem] bg-sand shadow-[0_1px_0_rgba(59,42,34,0.06)] ring-1 ring-ink/10">
                <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-sand">
                  <Image src={l.image} alt={`Portrait of ${l.name}`} fill sizes="(min-width: 1024px) 480px, (min-width: 640px) 45vw, 92vw" className="object-cover object-[50%_45%] transition-transform duration-[1.2s] ease-[var(--ease-river)] group-hover:scale-105" />
                </div>
                <figcaption className="flex min-w-0 flex-1 flex-col p-6 md:p-8">
                  <span className="font-display block text-2xl leading-tight md:text-[1.7rem]">{l.name}</span>
                  <span className="mt-1 text-ink/65">{l.role}</span>
                  {l.bio?.map((b) => (
                    <p key={b.slice(0, 24)} className="mt-4 break-words text-[1.05rem] leading-relaxed text-ink/80">{b}</p>
                  ))}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-8 max-w-xl text-ink/75">Brampton Triveni Mandir was founded by Mata Sita and Pandit Munesh Dhanrajh.</p>
        </div>
      </div>
    </section>
  );
}
