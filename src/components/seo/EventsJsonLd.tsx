import { getWhatsOn } from "@/lib/content";
import { settings } from "@/content/site";

const SITE = "https://bramptontrivenimandir.com";
const abs = (u: string) => (u.startsWith("http") ? u : `${SITE}${u}`);

/**
 * Upcoming events as schema.org Event data, so Google can list them in event results
 * and AI search tools can answer "what's on at the mandir". Built from the same flyers
 * the dashboard manages; only events with a start time are included.
 */
export default async function EventsJsonLd() {
  const { events } = await getWhatsOn();
  // the flyer list already drops events once their "hide after" day has passed
  const list = events
    .filter((e) => e.startsAt)
    .slice(0, 12)
    .map((e) => ({
      "@type": "Event",
      name: e.title,
      description: e.detail || e.when || undefined,
      startDate: e.startsAt,
      endDate: e.endsAt || undefined,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      image: [abs(e.image)],
      url: `${SITE}/events#coming-up`,
      location: {
        "@type": "Place",
        name: settings.fullName,
        address: {
          "@type": "PostalAddress",
          streetAddress: "20 Daviselm Drive",
          addressLocality: "Brampton",
          addressRegion: "ON",
          postalCode: "L6X 0E6",
          addressCountry: "CA",
        },
      },
      organizer: { "@type": "Organization", name: settings.fullName, url: SITE },
    }));
  if (!list.length) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": list }).replace(/</g, "\\u003c") }}
    />
  );
}
