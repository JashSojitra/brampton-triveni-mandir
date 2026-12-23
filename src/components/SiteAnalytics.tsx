import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/**
 * Visitor stats, both free and cookie-free:
 *  - Vercel Web Analytics: switch on in Vercel → project → Analytics.
 *  - Cloudflare Web Analytics (long-term history): set NEXT_PUBLIC_CF_BEACON_TOKEN.
 */
export default function SiteAnalytics() {
  const cf = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;
  return (
    <>
      {/* Vercel's stats only work on Vercel; on Cloudflare, its own Web Analytics is switched on in the dashboard */}
      {process.env.VERCEL && <Analytics />}
      {process.env.VERCEL && <SpeedInsights />}
      {cf && <Script src="https://static.cloudflareinsights.com/beacon.min.js" strategy="afterInteractive" data-cf-beacon={JSON.stringify({ token: cf })} />}
    </>
  );
}
