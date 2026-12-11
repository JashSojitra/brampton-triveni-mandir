import { features } from "@/content/site";
import type { MetadataRoute } from "next";

const base = "https://bramptontrivenimandir.com";
const routes = ["", "/visit", "/events", "/services", "/halls", "/learn", "/get-involved", "/our-story", "/gallery", ...(features.world ? ["/world"] : [])];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((r) => ({
    url: `${base}${r}`,
    changeFrequency: r === "" || r === "/events" || r === "/gallery" ? "weekly" : "monthly",
    priority: r === "" ? 1 : r === "/halls" || r === "/events" || r === "/visit" ? 0.9 : 0.7,
  }));
}
