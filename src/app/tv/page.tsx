import type { Metadata } from "next";
import { Suspense } from "react";
import TvShow from "@/components/tv/TvShow";
import { getTvData, TV_LINKS } from "@/lib/tv";

export const metadata: Metadata = {
  title: "Mandir TV",
  robots: { index: false, follow: false },
  alternates: { canonical: "/tv" },
};

async function Show() {
  const data = await getTvData();
  return <TvShow initial={data} links={TV_LINKS} />;
}

/** The slideshow for the TVs inside the mandir. Open full screen in a kiosk browser; it updates itself from the dashboard. */
export default function TvPage() {
  return (
    <Suspense fallback={<div style={{ position: "fixed", inset: 0, background: "#0c2433" }} />}>
      <Show />
    </Suspense>
  );
}
