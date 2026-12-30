import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumb, hallVenues } from "@/lib/seo";
import PageHero from "@/components/PageHero";
import RiverThread from "@/components/RiverThread";
import Halls from "@/components/home/Halls";
import HallDetails from "@/components/HallDetails";
import Accordion from "@/components/ui/Accordion";
import SectionHead from "@/components/ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import { settings } from "@/content/site";

const HALL_FORM = "https://docs.google.com/forms/d/e/1FAIpQLScaxne3ca_JML2TuWRNa2BiVJknAkARZIGkHjjNbEuhj8JVMg/viewform";

export const metadata: Metadata = { title: "Hall Rentals", alternates: { canonical: "/halls" }, description: "Book Hall Kailash or Hall Vaikunth at Brampton Triveni Mandir for weddings, receptions, birthdays and cultural events, with catering and Panditji available." };

const faqs = [
  { q: "How much does a hall cost?", a: <>It depends on the date, the hall and what you&apos;d like included. Fill out the booking form below, call {settings.phone} or email {settings.email}, and the bookings team will give you a quote.</> },
  { q: "Which hall fits my event?", a: <>Hall Vaikunth is the larger hall (10,000 sq ft) with a full 48 ft stage and bride and groom suites, ideal for weddings, mandaps and shows. Hall Kailash (6,500 sq ft) is bright and open, with three portable stages, great for receptions, birthdays and dinners. Not sure? Ask the bookings team and they&apos;ll suggest one.</> },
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
      <JsonLd data={[breadcrumb("Hall Rentals", "/halls"), ...hallVenues()]} />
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
              <SectionHead id="request-head" deva="उत्सव भवन" title="Request a Date" lede="Pick whichever is easiest. The bookings team will reply about availability and pricing." />
            </div>
            <ul className="grid gap-4 md:col-span-7">
              {[
                { title: "Fill out the booking form", body: "Share your date, hall and guest count in a short Google Form.", href: HALL_FORM, label: "Open the form", external: true, primary: true, icon: "form" },
                { title: "Call the office", body: `Talk to the bookings team at ${settings.phone}.`, href: settings.phoneHref, label: `Call ${settings.phone}`, icon: "phone" },
                { title: "Send an email", body: `Write to ${settings.email} with your date and event.`, href: `mailto:${settings.email}?subject=${encodeURIComponent("Hall booking request")}`, label: "Email the office", icon: "mail" },
              ].map((o) => (
                <li key={o.title} className="flex flex-col gap-4 rounded-3xl bg-sand p-6 ring-1 ring-ink/10 sm:flex-row sm:items-center sm:justify-between md:p-7">
                  <div className="flex items-start gap-4">
                    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${o.primary ? "bg-gold text-ink" : "bg-ink text-ivory"}`} aria-hidden>
                      <OptionIcon name={o.icon} />
                    </span>
                    <div>
                    <h3 className="font-display text-2xl">{o.title}</h3>
                    <p className="mt-1 text-ink/75">{o.body}</p>
                  </div>
                  </div>
                  <a href={o.href} {...(o.external ? { target: "_blank", rel: "noreferrer" } : {})} className={`btn shrink-0 ${o.primary ? "btn-gold" : "btn-ink"}`}>{o.label}</a>
                </li>
              ))}
            </ul>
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

function OptionIcon({ name }: { name: string }) {
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "phone")
    return <svg {...common}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2z" /></svg>;
  if (name === "mail")
    return <svg {...common}><rect x="2.5" y="4.5" width="19" height="15" rx="2.5" /><path d="m3 6 9 7 9-7" /></svg>;
  return <svg {...common}><rect x="5" y="3.5" width="14" height="18" rx="2.5" /><path d="M9 3.5h6v2.5H9z" /><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" /></svg>;
}
