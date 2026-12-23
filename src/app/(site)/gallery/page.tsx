import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import RiverThread from "@/components/RiverThread";
import Gallery from "@/components/home/Gallery";
import { settings } from "@/content/site";

export const metadata: Metadata = { title: "Gallery", alternates: { canonical: "/gallery" }, description: "Photos from programs, festivals and celebrations at Brampton Triveni Mandir." };

export default function GalleryPage() {
  return (
    <>
      <PageHero deva="झलकियाँ" title="Gallery" lede="Programs, festivals and celebrations from the Triveni family, straight from our Facebook page." image="/img/p/header-gallery-page.webp">
        <a href={settings.social.facebook} target="_blank" rel="noreferrer" className="btn btn-gold">Follow on Facebook</a>
        <a href={settings.social.instagram} target="_blank" rel="noreferrer" className="btn btn-ghost-light">Instagram</a>
      </PageHero>
      <RiverThread>
        <Gallery />
      </RiverThread>
    </>
  );
}
