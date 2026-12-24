import type { Metadata } from "next";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import RiverThread from "@/components/RiverThread";
import NewsletterForm from "@/components/NewsletterForm";
import SectionHead from "@/components/ui/SectionHead";
import { getWhatsOn } from "@/lib/content";
import { wrapCls } from "@/lib/ui";
import { settings } from "@/content/site";

export const metadata: Metadata = {
  title: "Bhajan Jam",
  alternates: { canonical: "/bhajan-jam" },
  description: "An open night of bhajans at Brampton Triveni Mandir. Get an email when the next Bhajan Jam is announced.",
};

/** Upcoming Bhajan Jams come from the flyers added in the dashboard, so this list updates (and empties) on its own. */
async function UpcomingJams() {
  const { events } = await getWhatsOn();
  // "Bhajan" in the title or tag, or "Bhajan Jam" anywhere (so "Old Year's Night" with a Bhajan Jam description counts too)
  const jams = events.filter((e) => /bhajan/i.test(`${e.title} ${e.tag ?? ""}`) || /bhajan\s*jam/i.test(e.detail ?? ""));
  if (!jams.length) {
    return <p className="text-ink/70">The next date will be announced soon. Sign up above and you&apos;ll be the first to know.</p>;
  }
  return (
    <ul className="grid gap-6 sm:grid-cols-2">
      {jams.map((j) => (
        <li key={j.id ?? j.title} className="overflow-hidden rounded-3xl bg-ivory ring-1 ring-ink/10">
          <Image src={j.image} alt={j.title} width={j.w} height={j.h} sizes="(min-width: 640px) 40vw, 90vw" className="h-auto w-full" />
          <div className="p-5">
            {j.when && <p className="text-sm font-semibold text-terra-deep">{j.when}</p>}
            <p className="mt-1 font-display text-2xl leading-tight">{j.title}</p>
            {j.detail && <p className="mt-2 text-ink/75">{j.detail}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function BhajanJamPage() {
  return (
    <>
      <PageHero
        deva="भजन संध्या"
        title="Bhajan Jam"
        lede="An open night of bhajans with harmonium, dholak and tabla. Sing along, bring an instrument, or just sit back and soak it in."
        image="/img/p/highlights-bhajan-jamming-photo-1.webp"
        imageAlt="Musicians leading bhajans at a Bhajan Jam"
      >
        <a href="#alerts" className="btn btn-gold">Get Bhajan Jam alerts</a>
      </PageHero>

      <RiverThread>
        <section id="alerts" className={`${wrapCls} scroll-mt-24 py-16 md:py-24`}>
          <div className="grid gap-10 md:grid-cols-2 md:items-start">
            <SectionHead deva="सूचना" title="Never Miss a Jam" lede="Leave your name and email and we'll let you know whenever a Bhajan Jam is announced. Only Bhajan Jam news, and you can unsubscribe any time." />
            <div className="rounded-3xl bg-night p-6 text-ivory md:p-8">
              <NewsletterForm list="bhajan" />
              <p className="mt-4 text-sm text-ivory/65">
                Kit will send a quick email asking you to confirm. Prefer WhatsApp?{" "}
                <a href={settings.social.whatsapp} target="_blank" rel="noreferrer" className="link-underline font-semibold text-ivory">Follow the mandir channel</a>.
              </p>
            </div>
          </div>
        </section>

        <section className={`${wrapCls} pb-20 md:pb-28`}>
          <SectionHead deva="आगामी" title="Coming Up" />
          <div className="mt-8">
            <UpcomingJams />
          </div>
        </section>
      </RiverThread>
    </>
  );
}
