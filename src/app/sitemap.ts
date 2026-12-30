import { features } from "@/content/site";
import { getStories } from "@/lib/stories";
import type { MetadataRoute } from "next";

const base = "https://bramptontrivenimandir.com";
const routes = ["", "/visit", "/events", "/bhajan-jam", "/services", "/halls", "/learn", "/get-involved", "/stories", "/our-story", "/gallery", "/privacy", ...(features.world ? ["/world"] : [])];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = routes.map((r) => ({
    url: `${base}${r}`,
    changeFrequency: r === "" || r === "/events" || r === "/gallery" || r === "/stories" ? "weekly" : "monthly",
    priority: r === "" ? 1 : r === "/halls" || r === "/events" || r === "/visit" ? 0.9 : 0.7,
  }));
  // every published story gets its own entry, so festival write-ups show up in search
  const stories = (await getStories().catch(() => [])).map((s) => ({
    url: `${base}/stories/${s.slug}`,
    lastModified: s.updatedAt ? new Date(s.updatedAt) : undefined,
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));
  return [...pages, ...stories];
}
