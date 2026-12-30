import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumb } from "@/lib/seo";
import { Suspense } from "react";
import EventsJsonLd from "@/components/seo/EventsJsonLd";
import PageHero from "@/components/PageHero";
import RiverThread from "@/components/RiverThread";
import Events from "@/components/home/Events";
import { WhatsOnLive as WhatsOn } from "@/components/Live";
import WeeklyRhythm from "@/components/home/WeeklyRhythm";
import FestivalRiver from "@/components/home/FestivalRiverLive";
import { settings } from "@/content/site";
import CalendarFeeds from "@/components/CalendarFeeds";

export const metadata: Metadata = { title: "Events", alternates: { canonical: "/events" }, description: "Sundarkand Path, bhajan jamming, weekly satsang, monthly programs and festivals at Brampton Triveni Mandir." };

export default function EventsPage() {
  return (
    <>
      <JsonLd data={breadcrumb("Events", "/events")} />
      <PageHero deva="कार्यक्रम" title="Events and Festivals" lede="Sundarkand Path every month, bhajan nights, five weekly programs and festivals all year round." image="/img/p/header-events-page.webp">
        <a href="#sundarkand" className="btn btn-gold">Sundarkand Path</a>
        <a href="#bhajan" className="btn btn-ghost-light">Bhajan jamming</a>
        <a href="#calendar" className="btn btn-ghost-light">Add to my calendar</a>
        <a href={settings.social.whatsapp} target="_blank" rel="noreferrer" className="btn btn-ghost-light">Get updates on WhatsApp</a>
      </PageHero>
      <Suspense fallback={null}>
        <EventsJsonLd />
      </Suspense>
      <RiverThread>
        <WhatsOn id="coming-up" only="events" heading="Coming up at the mandir" />
        <Events />
        <WeeklyRhythm />
        <CalendarFeeds />
        <FestivalRiver />
      </RiverThread>
    </>
  );
}
