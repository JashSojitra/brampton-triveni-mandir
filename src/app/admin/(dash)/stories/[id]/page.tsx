import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import StoryForm from "@/components/admin/StoryForm";
import { getStoryById } from "@/lib/stories";
import { festivals } from "@/content/site";
import { atLeast } from "@/lib/staff";
import { h1 } from "@/components/admin/ui";

export const metadata = { title: "Edit story" };

async function Body({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ festival?: string }> }) {
  const { id } = await params;
  const { festival } = await searchParams;
  return (
    <Gate min="editor">
      {async (me) => {
        const story = id === "new" ? null : await getStoryById(id);
        if (id !== "new" && !story) notFound();
        return (
          <>
            <Link href="/admin/stories" className="text-sm font-semibold text-ink/60 hover:text-ink">← All stories</Link>
            <h1 className={`${h1} mb-8 mt-2`}>{story ? `Edit “${story.title}”` : "New story"}</h1>
            <StoryForm
              story={story}
              festivals={festivals.map((f) => ({ key: f.key, name: f.name }))}
              defaultFestival={festival}
              canDelete={atLeast(me.role, "admin")}
            />
          </>
        );
      }}
    </Gate>
  );
}

export default function Page(props: { params: Promise<{ id: string }>; searchParams: Promise<{ festival?: string }> }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Body {...props} />
    </Suspense>
  );
}
