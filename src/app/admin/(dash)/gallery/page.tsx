import { Suspense } from "react";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import GalleryAdmin from "@/components/admin/GalleryAdmin";
import { getAllGalleryEvents, hiddenGalleryIds } from "@/lib/facebook";
import { instagramStatus } from "@/lib/instagram";
import ConnectionCard from "@/components/admin/ConnectionCard";
import { h1 } from "@/components/admin/ui";

export const metadata = { title: "Gallery" };

export default function Page() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Gate min="editor">
        {async () => {
          const [{ events, source }, hidden, ig] = await Promise.all([getAllGalleryEvents(), hiddenGalleryIds(), instagramStatus()]);
          return (
            <>
              <h1 className={h1}>Gallery</h1>
              <p className="mb-8 mt-2 max-w-2xl text-ink/70">
                {source === "instagram" || source === "facebook"
                  ? "Albums come in by themselves from the mandir's Instagram, checked every hour. Hide any you don't want on the Gallery page. Hiding here doesn't touch Instagram."
                  : "Albums appear here once the Instagram connection is working."}
              </p>
              <ConnectionCard ig={ig} />
              <GalleryAdmin
                albums={events.map((e) => ({ id: e.id, title: e.title, date: e.date ?? null, count: e.count ?? e.photos.length, cover: e.photos[0]?.thumb ?? e.photos[0]?.src ?? "", link: e.link ?? null }))}
                hidden={hidden}
              />
            </>
          );
        }}
      </Gate>
    </Suspense>
  );
}
