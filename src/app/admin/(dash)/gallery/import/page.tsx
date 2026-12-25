import { Suspense } from "react";
import Link from "next/link";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import ImportPicker from "@/components/admin/ImportPicker";
import { h1 } from "@/components/admin/ui";

export const metadata = { title: "Add older posts" };

export default function Page() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Gate min="editor">
        {async () => (
          <>
            <Link href="/admin/gallery" className="text-sm font-semibold text-ink/70 underline">← Gallery</Link>
            <h1 className={`${h1} mt-2`}>Add older posts from Instagram</h1>
            <p className="mb-8 mt-2 max-w-2xl text-ink/70">
              Tick the posts you want on the Gallery page, then save. The website keeps its own copy of every photo, so saved albums stay even if Instagram changes. Albums with several photos work best. Already-saved posts are marked.
            </p>
            <ImportPicker />
          </>
        )}
      </Gate>
    </Suspense>
  );
}
