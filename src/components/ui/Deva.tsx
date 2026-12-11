import { glossary } from "@/content/site";

/**
 * A Hindi word set in Rozha One, always paired with its plain-English meaning
 * so nobody has to guess. Pass `en` to override the glossary.
 */
export default function Deva({
  hi,
  en,
  light = false,
  size = "md",
  className = "",
}: {
  hi: string;
  en?: string;
  light?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const meaning = en ?? glossary[hi];
  const hiSize = size === "lg" ? "text-[clamp(1.6rem,2.6vw,2.2rem)]" : size === "sm" ? "text-lg" : "text-[1.45rem] md:text-[1.6rem]";
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-3 gap-y-0.5 ${className}`}>
      <span lang="hi" className={`font-deva ${hiSize} ${light ? "text-gold" : "text-terra"}`}>
        {hi}
      </span>
      {meaning && (
        <span className={`text-[0.85rem] font-semibold italic ${light ? "text-ivory/60" : "text-ink/55"}`}>
          {meaning}
        </span>
      )}
    </span>
  );
}
