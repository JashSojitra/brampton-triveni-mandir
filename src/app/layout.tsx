import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/500.css";
import "@fontsource/mukta/600.css";
import "@fontsource/mukta/700.css";
import "@fontsource/mukta/800.css";
import "@fontsource/rozha-one/devanagari-400.css";
import "@fontsource/rozha-one/latin-400.css";
import "@fontsource/tiro-devanagari-hindi/devanagari-400.css";
import "@fontsource/noto-serif-devanagari/400.css";
import "@fontsource/noto-serif-devanagari/600.css";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import SiteAnalytics from "@/components/SiteAnalytics";
import { LITE_SCRIPT } from "@/lib/lite";
import { BOOT_SCRIPT } from "@/lib/boot-log";
import { settings } from "@/content/site";

export const metadata: Metadata = {
  // link previews need absolute URLs: the production domain Vercel reports (the custom domain once it's attached)
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://bramptontrivenimandir.com",
  ),
  alternates: { canonical: "/" },
  title: {
    default: "Brampton Triveni Mandir and Community Centre",
    template: "%s | Brampton Triveni Mandir",
  },
  description:
    "A Hindu mandir and community centre in Brampton, Ontario. Daily aarti, weekly satsang, festivals, classes, pujas and hall rentals for weddings and celebrations.",
  // the share image is src/app/opengraph-image.jpg (1200×630), picked up automatically
  openGraph: {
    type: "website",
    locale: "en_CA",
    siteName: "Brampton Triveni Mandir",
    title: "Brampton Triveni Mandir",
    description: "Where three rivers meet. Daily aarti, festivals, classes and hall rentals in Brampton.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0c2433",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HinduTemple",
  "@id": "https://bramptontrivenimandir.com/#mandir",
  name: settings.fullName,
  alternateName: ["Brampton Triveni Mandir", "Triveni Mandir"],
  url: "https://bramptontrivenimandir.com",
  logo: "https://bramptontrivenimandir.com/apple-icon.png",
  image: "https://bramptontrivenimandir.com/opengraph-image.jpg",
  description:
    "A Hindu mandir and community centre in Brampton, Ontario, open every day from 8 am to 9 pm, with daily aarti, weekly satsang and katha, festivals, Triveni Vidya classes, pujas and two halls for weddings and celebrations.",
  isAccessibleForFree: true,
  publicAccess: true,
  address: {
    "@type": "PostalAddress",
    streetAddress: "20 Daviselm Drive",
    addressLocality: "Brampton",
    addressRegion: "ON",
    postalCode: "L6X 0E6",
    addressCountry: "CA",
  },
  telephone: "+1-905-450-3451",
  email: settings.email,
  openingHours: "Mo-Su 08:00-21:00",
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "08:00", closes: "21:00" },
  ],
  hasMap: "https://maps.google.com/?q=20+Daviselm+Drive,+Brampton,+ON+L6X+0E6",
  sameAs: [settings.social.youtube, settings.social.instagram, settings.social.facebook],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-CA" className="is-loading">
      <body>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LITE_SCRIPT }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] btn btn-gold">
          Skip to content
        </a>
        {/* shared temple-arch clip path, in object bounding box units so it fits any element */}
        <svg width="0" height="0" aria-hidden className="absolute">
          <defs>
            <clipPath id="arch-clip" clipPathUnits="objectBoundingBox">
              <path d="M0,1 L0,0.34 C0,0.2 0.12,0.12 0.26,0.08 C0.38,0.05 0.45,0.035 0.5,0 C0.55,0.035 0.62,0.05 0.74,0.08 C0.88,0.12 1,0.2 1,0.34 L1,1 Z" />
            </clipPath>
          </defs>
        </svg>
        <ToastProvider>{children}</ToastProvider>
        <SiteAnalytics />
        <div className="film-grain" aria-hidden />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
