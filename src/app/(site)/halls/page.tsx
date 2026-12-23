import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import RiverThread from "@/components/RiverThread";
import Halls from "@/components/home/Halls";
import HallRequestForm from "@/components/HallRequestForm";
import Accordion from "@/components/ui/Accordion";
import SectionHead from "@/components/ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import { settings } from "@/content/site";

export const metadata: Metadata = { title: "Hall Rentals", alternates: { canonical: "/halls" }, description: "Book Hall Kailash or Hall Vaikunth at Brampton Triveni Mandir for weddings, receptions, birthdays and cultural events, with catering and Panditji available." };

const faqs = [
  { q: "How much does a hall cost?", a: <>It depends on the date, the hall and what you&apos;d like included. Send a request below or call {settings.phone} and the bookings team will give you a quote.</> },
  { q: "Which hall fits my event?", a: <>Hall Kailash is the bright, open hall for weddings, receptions and large dinners. Hall Vaikunth is the lower-level hall with a full stage, ideal for mandaps and shows. Not sure? Choose &ldquo;Not sure yet&rdquo; in the request and we&apos;ll suggest one.</> },
  { q: "Can you arrange catering and a Panditji?", a: <>Yes. Catering, a sound system, projector screens, dressing rooms and a Panditji for your puja can all be arranged with the booking.</> },
  { q: "Is the hall accessible?", a: <>Yes, there is elevator access to the lower level.</> },
];

export default function HallsPage() {
  return (
    <>
      <PageHero deva="उत्सव भवन" title="Hall Rentals" lede="Two halls for weddings, receptions, birthdays and shows, with catering, sound and a Panditji all under one roof." image="/img/p/header-halls-page.webp">
        <a href="#request" className="btn btn-gold">Request a date</a>
        <a href={settings.phoneHref} className="btn btn-ghost-light">Call {settings.phone}</a>
      </PageHero>
      <RiverThread>
        <Halls />
        <section id="request" aria-labelledby="request-head" className="scroll-mt-20 bg-ivory py-24 md:py-32">
          <div className={`${wrapCls} grid gap-12 md:grid-cols-12`}>
            <div className="md:col-span-5">
              <SectionHead id="request-head" deva="उत्सव भवन" title="Request a Date" lede="Three quick steps. We'll reply about availability and pricing." />
            </div>
            <div className="md:col-span-7"><HallRequestForm /></div>
          </div>
        </section>
        <section aria-labelledby="halls-faq" className="bg-sand py-24 md:py-32">
          <div className={`${wrapCls} grid gap-12 md:grid-cols-12`}>
            <div className="md:col-span-5"><SectionHead id="halls-faq" deva="उत्सव भवन" title="Good to Know" /></div>
            <div className="md:col-span-7"><Accordion items={faqs} /></div>
          </div>
        </section>
      </RiverThread>
    </>
  );
}
