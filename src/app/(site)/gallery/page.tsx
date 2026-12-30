import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumb } from "@/lib/seo";
import PageHero from "@/components/PageHero";
import RiverThread from "@/components/RiverThread";
import EventGallery from "@/components/EventGallery";
import { getGalleryEvents } from "@/lib/facebook";
import { wrapCls } from "@/lib/ui";
import { settings } from "@/content/site";

export const metadata: Metadata = { title: "Gallery", alternates: { canonical: "/gallery" }, description: "Photos from programs, festivals and celebrations at Brampton Triveni Mandir, by event." };

export default async function GalleryPage() {
  const { events } = await getGalleryEvents();
  return (
    <>
      <JsonLd data={breadcrumb("Gallery", "/gallery")} />
      <PageHero deva="झलकियाँ" title="Gallery" lede="Programs, festivals and celebrations from the Triveni family, event by event." image="/img/p/header-gallery-page.webp">
        <a href={settings.social.facebook} target="_blank" rel="noreferrer" className="btn btn-gold">Follow on Facebook</a>
        <a href={settings.social.instagram} target="_blank" rel="noreferrer" className="btn btn-ghost-light">Instagram</a>
      </PageHero>
      <RiverThread>
        <section aria-label="Photos by event" className="bg-ivory py-24 md:py-32">
          <div className={wrapCls}>
            <EventGallery events={events.map((e) => ({ ...e, photos: e.photos.map(({ src, thumb, caption, link }) => ({ src, thumb, caption, link })) }))} />
          </div>
        </section>
      </RiverThread>
    </>
  );
}
