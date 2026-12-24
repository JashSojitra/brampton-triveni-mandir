import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Google Cloud Run builds set BUILD_STANDALONE=1 to get a small self-contained server; Vercel builds are unchanged.
  ...(process.env.BUILD_STANDALONE === "1" ? { output: "standalone" as const } : {}),
  cacheComponents: true,
  // Old Wix addresses keep working: Google rankings and shared links land on the new pages.
  async redirects() {
    const to = (dest: string, sources: string[]) => sources.map((source) => ({ source, destination: dest, permanent: true }));
    return [
      ...to("/visit", ["/contact-us", "/feedback", "/parking", "/frequently-asked-questions-faq"]),
      ...to("/our-story", ["/about-us", "/about", "/projects", "/saundaryam", "/50ft-bhagwan-shiva-murti-guyana"]),
      ...to("/services", ["/services-5", "/become-a-pandit", "/sundarkand-path"]),
      ...to("/halls", ["/hallbookings", "/hall-bookings"]),
      ...to("/learn", ["/all-classes", "/class-calendar", "/yoga", "/music-classes", "/religion-classes", "/language-classes", "/bollywood"]),
      ...to("/events", ["/calendar", "/event-details-registration/:slug*", "/about-9"]),
      ...to("/get-involved", ["/donate", "/volunteer", "/youth-group", "/seniors-group", "/news-letter", "/support-us"]),
      ...to("/gallery", ["/gallery-03"]),
      ...to("/", ["/forum", "/forum/:slug*", "/general-1", "/physical-health", "/shop", "/product-page/:slug*", "/category/:slug*", "/so/:slug*", "/post/:slug*", "/blog"]),
    ];
  },
  // The temporary vercel.app address must never compete with the real domain on Google.
  async headers() {
    return [
      { source: "/:path*", has: [{ type: "host", value: "(?<sub>.*)\\.vercel\\.app" }], headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      // newsletter bodies are loaded into Kit's editor, so Kit's site may fetch them; they stay out of search
      { source: "/newsletter/:path*", headers: [{ key: "Access-Control-Allow-Origin", value: "https://app.kit.com" }, { key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
