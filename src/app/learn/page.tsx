import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import RiverThread from "@/components/RiverThread";
import Learn from "@/components/home/Learn";
import { settings } from "@/content/site";

export const metadata: Metadata = { title: "Learn", description: "Triveni Vidya classes in music, dance, Hindi, Sanskrit, dharma, yoga and STEAM at Brampton Triveni Mandir." };

export default function LearnPage() {
  return (
    <>
      <PageHero deva="त्रिवेणी विद्या" title="Triveni Vidya" lede="Music, dance, language and dharma classes for children and adults, taught at the mandir by our community of teachers." image="/img/dancers-murtis.webp">
        <a href={`mailto:${settings.email}?subject=Triveni%20Vidya%20classes`} className="btn btn-gold">Ask about classes</a>
        <a href={settings.phoneHref} className="btn btn-ghost-light">Call the office</a>
      </PageHero>
      <RiverThread>
        <Learn />
      </RiverThread>
    </>
  );
}
