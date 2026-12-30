// Structured data (schema.org) for search engines and AI answer engines.
// Everything here is built from the same content files the pages show, so it never says more than the page does.

import { classes, halls, services, settings } from "@/content/site";

export const SITE = "https://bramptontrivenimandir.com";
const MANDIR = { "@id": `${SITE}/#mandir` };

/** Home > Page, so search results show the page's place in the site. */
export function breadcrumb(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name, item: `${SITE}${path}` },
    ],
  };
}

/** Questions and answers, as plain text, for Google's FAQ results and AI assistants. */
export function faqPage(items: { q: string; text: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.text } })),
  };
}

/** Triveni Vidya classes, one Course each, offered by the mandir. Fees aren't published. */
export function classesList() {
  const all = classes.flatMap((g) => g.items.map((name) => ({ name, group: g.group })));
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Triveni Vidya classes at Brampton Triveni Mandir",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Course",
        name: c.name,
        description: `${c.name} (${c.group}) class at Brampton Triveni Mandir, Brampton, Ontario. Register online with the class form.`,
        provider: { "@type": "Organization", name: settings.fullName, sameAs: SITE },
        url: `${SITE}/learn`,
        inLanguage: "en",
      },
    })),
  };
}

/** Pujas and sanskars the mandir performs, booked through the office. */
export function servicesCatalog() {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Pujas and services at Brampton Triveni Mandir",
    url: `${SITE}/services`,
    itemListElement: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.name, description: s.note, provider: MANDIR, areaServed: "Brampton, Ontario" },
    })),
  };
}

/** The two halls, as event venues inside the mandir. */
export function hallVenues() {
  return halls.map((h) => ({
    "@context": "https://schema.org",
    "@type": "EventVenue",
    name: `${h.name}, ${settings.fullName}`,
    description: `${h.summary} ${h.specs.area}, ${h.specs.size}, ${h.specs.ceiling} ceiling. Stage: ${h.specs.stage}.`,
    containedInPlace: MANDIR,
    address: { "@type": "PostalAddress", streetAddress: "20 Daviselm Drive", addressLocality: "Brampton", addressRegion: "ON", postalCode: "L6X 0E6", addressCountry: "CA" },
    image: `${SITE}${h.images[0]}`,
    url: `${SITE}/halls`,
  }));
}
