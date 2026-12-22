import { getGalleryPhotos } from "@/lib/facebook";
import SectionHead from "../ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import GalleryGrid from "./GalleryGrid";
import { settings } from "@/content/site";

export default async function Gallery() {
  const { photos, source } = await getGalleryPhotos(18);
  return (
    <section aria-labelledby="gallery" className="bg-ivory py-28 md:py-36">
      <div className={wrapCls}>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHead
            id="gallery"
            deva="झलकियाँ"
            title="Moments from the Mandir"
            lede={
              source === "facebook"
                ? "The latest photos from our Facebook page, updated through the day."
                : "Programs, festivals and celebrations from the Triveni family."
            }
          />
          <a href={settings.social.facebook} target="_blank" rel="noreferrer" className="btn btn-ink">
            See every album on Facebook
          </a>
        </div>
        <GalleryGrid photos={photos} />
      </div>
    </section>
  );
}
