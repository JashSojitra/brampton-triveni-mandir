import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import RiverThread from "@/components/RiverThread";
import Halls from "@/components/home/Halls";
import HallRequestForm from "@/components/HallRequestForm";
import HallDetails from "@/components/HallDetails";
import Accordion from "@/components/ui/Accordion";
import SectionHead from "@/components/ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import { settings } from "@/content/site";

export const metadata: Metadata = { title: "Hall Rentals", alternates: { canonical: "/halls" }, description: "Book Hall Kailash or Hall Vaikunth at Brampton Triveni Mandir for weddings, receptions, birthdays and cultural events, with catering and Panditji available." };

const faqs = [
  { q: "How much does a hall cost?", a: <>It depends on the date, the hall and what you&apos;d like included. Send a request below or call {settings.phone} and the bookings team will give you a quote.</> },
  { q: "Which hall fits my event?", a: <>Hall Vaikunth is the larger hall (10,000 sq ft) with a full 48 ft stage and bride and groom suites, ideal for weddings, mandaps and shows. Hall Kailash (6,500 sq ft) is bright and open, with three portable stages, great for receptions, birthdays and dinners. Not sure? Choose &ldquo;Not sure yet&rdquo; in the request and we&apos;ll suggest one.</> },
  { q: "What are the event timings?", a: <>Events are booked in 5-hour slots. You can start as early as 7 am, and every event must finish by 8 pm.</> },
  { q: "When can decorators and suppliers set up?", a: <>They get up to 2 hours to set up. For a morning event, they can come the evening before from 6 to 8 pm. For a later event, they can start as early as 7 am. Setup that runs past 2 hours costs extra, unless the hall is free.</> },
  { q: "Can we bring outside catering?", a: <>Yes, as long as all food is strictly vegetarian and there is no alcohol. The mandir doesn&apos;t provide disposables or utensils for outside catering. Catering can also be arranged through the mandir.</> },
  { q: "Do we have to use the hall's sound system?", a: <>Yes, in-house sound is required. It includes 5 mics, 2 stage monitors and 8 main speakers, and more mics or monitors can be added. You can bring your own DJ or sound operator, or hire the mandir&apos;s operator.</> },
  { q: "Can we use the projector screens?", a: <>Yes, all three screens can be added to your booking. Bring a laptop with an HDMI port. To show the stage camera on the screens, hire the mandir&apos;s operator or book a short demo first.</> },
  { q: "Is security required?", a: <>Yes, for every event with more than 100 guests. Paid police are also required for events considered high risk.</> },
  { q: "What if the parking lot fills up?", a: <>There are three more parking areas within a 5-minute walk. See the <a href="/visit" className="link-underline font-semibold">parking guide</a>.</> },
  { q: "Is the hall accessible?", a: <>Yes. There are accessible washrooms and an elevator.</> },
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
        <HallDetails />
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
