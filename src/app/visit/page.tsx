import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import RiverThread from "@/components/RiverThread";
import Visit from "@/components/home/Visit";
import Accordion from "@/components/ui/Accordion";
import SectionHead from "@/components/ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import { settings } from "@/content/site";

export const metadata: Metadata = { title: "Visit", description: "Hours, daily aarti times, directions and what to expect on your first visit to Brampton Triveni Mandir." };

const faqs = [
  { q: "When is the mandir open?", a: <>Every day from 8 am to 9 pm. Aarti is at 8 am, 12 pm and 7 pm.</> },
  { q: "Do I need to book to visit?", a: <>No. Walk in any time during opening hours for darshan. Pujas and hall bookings are arranged with the office.</> },
  { q: "What should I know before coming in?", a: <>Please remove your shoes at the shoe room, dress modestly, and keep phones on silent in the mandir hall.</> },
  { q: "Is there food?", a: <>Bhojan is shared after the weekly programs on Sunday, Monday, Tuesday and Purnima.</> },
  { q: "How do I book a puja?", a: <>Call the office at <a className="link-underline font-semibold" href={settings.phoneHref}>{settings.phone}</a>. Pujas can be done at the mandir or at your home.</> },
];

export default function VisitPage() {
  return (
    <>
      <PageHero deva="स्वागतम्" title="Plan your visit" lede="Open every day of the year. Walk in for darshan, stay for aarti, and share bhojan after the weekly programs." image="/img/approach/aerial.webp">
        <a href={settings.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-gold">Get directions</a>
        <a href={settings.phoneHref} className="btn btn-ghost-light">Call {settings.phone}</a>
      </PageHero>
      <RiverThread>
        <Visit />
        <section aria-label="Map" className="bg-ivory pb-24">
          <div className={wrapCls}>
            <div className="overflow-hidden rounded-[2rem] ring-1 ring-ink/10">
              <iframe title="Map to Brampton Triveni Mandir" src="https://www.google.com/maps?q=20+Daviselm+Drive,+Brampton,+ON+L6X+0E6&output=embed" loading="lazy" className="h-[380px] w-full md:h-[460px]" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          </div>
        </section>
        <section aria-labelledby="visit-faq" className="bg-sand py-24 md:py-32">
          <div className={`${wrapCls} grid gap-12 md:grid-cols-12`}>
            <div className="md:col-span-5"><SectionHead id="visit-faq" deva="स्वागतम्" title="First time here?" /></div>
            <div className="md:col-span-7"><Accordion items={faqs} /></div>
          </div>
        </section>
      </RiverThread>
    </>
  );
}
