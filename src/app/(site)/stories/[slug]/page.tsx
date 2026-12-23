import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "@/components/ui/SiteImage";
import StoryBody from "@/components/StoryBody";
import { getStories, getStory } from "@/lib/stories";
import { festivals, settings } from "@/content/site";
import { wrapCls } from "@/lib/ui";

const fmtDate = (d: string | null) =>
  d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-CA", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" }) : "";

type P = { params: Promise<{ slug: string }> };

// published stories are built ahead; ones published later render on first visit
export async function generateStaticParams() {
  const all = await getStories();
  return all.length ? all.map((s) => ({ slug: s.slug })) : [{ slug: "welcome" }];
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = await getStory((await params).slug);
  if (!s) return { title: "Story" };
  return {
    title: s.title,
    description: s.excerpt || undefined,
    alternates: { canonical: `/stories/${s.slug}` },
    openGraph: { type: "article", title: s.title, description: s.excerpt || undefined, images: s.cover ? [{ url: s.cover.url, width: s.cover.w, height: s.cover.h }] : undefined },
  };
}

async function Story({ params }: P) {
  const story = await getStory((await params).slug);
  if (!story) notFound();
  const festival = festivals.find((f) => f.key === story.festival);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: story.title,
    description: story.excerpt || undefined,
    datePublished: story.eventDate || undefined,
    dateModified: story.updatedAt,
    image: [story.cover?.url, ...story.photos.slice(0, 5).map((p) => p.url)].filter(Boolean),
    publisher: { "@type": "Organization", name: settings.fullName },
    about: festival ? { "@type": "Event", name: festival.name } : undefined,
  };
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="on-night relative overflow-hidden bg-night pb-14 pt-32 text-ivory md:pb-20 md:pt-40">
        {story.cover && (
          <>
            <Image src={story.cover.url} alt="" fill priority sizes="100vw" className="object-cover opacity-55" />
            <div className="absolute inset-0 scrim-up [--scrim-a:0.95]" />
          </>
        )}
        <div className={`${wrapCls} relative`}>
          <nav aria-label="Breadcrumb" className="text-sm text-ivory/75">
            <Link href="/stories" className="hover:text-ivory">Stories</Link>
            {festival && <span> / {festival.name}</span>}
          </nav>
          <h1 className="font-display t-1 mt-4 max-w-4xl">{story.title}</h1>
          <p className="mt-4 text-lg text-gold-soft">{fmtDate(story.eventDate)}</p>
          {story.excerpt && <p className="mt-4 max-w-2xl text-lg text-ivory/85">{story.excerpt}</p>}
        </div>
      </header>

      <div className="bg-ivory py-14 md:py-20">
        <div className={`${wrapCls} grid gap-14`}>
          {story.body && (
            <div className="mx-auto w-full max-w-[68ch]">
              <StoryBody text={story.body} />
            </div>
          )}
          {story.photos.length > 0 && (
            <section aria-label="Photos">
              <h2 className="font-display t-2 mb-6">Photos</h2>
              <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4">
                {story.photos.map((p, i) => (
                  <li key={p.url} className="break-inside-avoid overflow-hidden rounded-2xl bg-sand">
                    <Image src={p.url} alt={p.caption || `${story.title}, photo ${i + 1}`} width={p.w} height={p.h} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" className="h-auto w-full" />
                    {p.caption && <p className="px-4 py-3 text-sm text-ink/75">{p.caption}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <div className="mx-auto flex w-full max-w-[68ch] flex-wrap gap-3 border-t border-ink/10 pt-8">
            <Link href="/stories" className="btn btn-ink">More stories</Link>
            <Link href="/events#festivals" className="btn bg-sand text-ink hover:bg-gold-soft">Upcoming festivals</Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Page(props: P) {
  return (
    <Suspense fallback={<div className="min-h-[70svh] bg-night" />}>
      <Story {...props} />
    </Suspense>
  );
}
