import Image from "@/components/ui/SiteImage";
import Link from "next/link";

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="Brampton Triveni Mandir, home">
      <Image
        src={light ? "/img/seal-white.png" : "/img/seal-colour.png"}
        alt=""
        width={44}
        height={44}
        priority
        className="h-10 w-auto transition-transform duration-700 ease-[var(--ease-river)] group-hover:rotate-[24deg]"
      />
      <span className={`font-display leading-none ${light ? "text-ivory" : "text-ink"}`}>
        <span className="block text-sm tracking-[0.02em] opacity-75">Brampton</span>
        <span className="block whitespace-nowrap text-base font-medium sm:text-lg">Triveni Mandir</span>
      </span>
    </Link>
  );
}
