import type { Metadata } from "next";
import Link from "next/link";
import Go from "./Go";

// The link people share after midnight. Chat apps read this page's preview card;
// visitors are sent straight on to the celebration screen on the home page.

const title = "Happy New Year 2027 from the Triveni family";
const description = "Har Har Mahadev! With love and blessings from Brampton Triveni Mandir. Open for the fireworks.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/new-year" },
  robots: { index: false, follow: true },
  openGraph: {
    title,
    description,
    url: "https://bramptontrivenimandir.com/new-year",
    siteName: "Brampton Triveni Mandir",
    type: "website",
    images: [{ url: "https://bramptontrivenimandir.com/og/new-year-2027.jpg", width: 1200, height: 630, alt: "Har Har Mahadev. Happy New Year 2027 from the Triveni family" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["https://bramptontrivenimandir.com/og/new-year-2027.jpg"] },
};

export default function NewYearPage() {
  return (
    <main className="grid min-h-svh place-items-center bg-night px-6 text-center text-ivory">
      <div>
        <p className="font-deva text-4xl text-gold">हर हर महादेव</p>
        <h1 className="font-display mt-2 text-5xl">Happy New Year 2027</h1>
        <p className="mt-4 text-ivory/80">With love and blessings from the Triveni family 🙏</p>
        <Link href="/?wish" className="btn btn-gold mt-8 inline-flex">See the fireworks</Link>
      </div>
      <Go />
    </main>
  );
}
