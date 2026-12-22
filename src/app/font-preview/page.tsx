import type { Metadata } from "next";
import FontPreview from "./FontPreview";

export const metadata: Metadata = { title: "Font options", robots: { index: false, follow: false } };

const families = ["Manrope", "DM Sans", "Figtree", "Plus Jakarta Sans", "Mukta", "Hind", "Source Sans 3"];
const href = `https://fonts.googleapis.com/css2?${families
  .map((f) => `family=${f.replace(/ /g, "+")}:wght@400;500;600;700`)
  .join("&")}&display=swap`;

export default function Page() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={href} precedence="default" />
      <FontPreview />
    </>
  );
}
