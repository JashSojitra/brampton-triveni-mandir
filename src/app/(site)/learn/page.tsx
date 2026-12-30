import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumb, classesList } from "@/lib/seo";
import PageHero from "@/components/PageHero";
import RiverThread from "@/components/RiverThread";
import { LearnLive as Learn } from "@/components/Live";
import { settings } from "@/content/site";

export const metadata: Metadata = { title: "Learn", alternates: { canonical: "/learn" }, description: "Triveni Vidya classes in music, dance, Hindi, Sanskrit, dharma, yoga and STEAM at Brampton Triveni Mandir." };

export default function LearnPage() {
  return (
    <>
      <JsonLd data={[breadcrumb("Learn", "/learn"), classesList()]} />
      <PageHero deva="त्रिवेणी विद्या" title="Triveni Vidya" lede="Music, dance, language and dharma classes for children and adults, taught at the mandir by our community of teachers." image="/img/p/header-learn-page.webp">
        <a href={settings.classForm} target="_blank" rel="noreferrer" className="btn btn-gold">Register online</a>
        <a href="#learn" className="btn btn-ghost-light">See this season&apos;s classes</a>
        <a href={settings.phoneHref} className="btn btn-ghost-light">Call the office</a>
      </PageHero>
      <RiverThread>
        <Learn />
      </RiverThread>
    </>
  );
}
