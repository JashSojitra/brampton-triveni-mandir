import { settings } from "@/content/site";

/** How to book or sponsor: we share details directly rather than publishing rates. */
export default function BookContact({ subject = "Booking enquiry", what = "book", dark = false, className = "" }: { subject?: string; what?: string; dark?: boolean; className?: string }) {
  return (
    <div className={className}>
      <p className={dark ? "text-ivory/75" : "text-ink/70"}>
        To {what}, email{" "}
        <a href={`mailto:${settings.email}?subject=${encodeURIComponent(subject)}`} className={`link-underline font-semibold ${dark ? "text-gold" : "text-terra-deep"}`}>
          {settings.email}
        </a>{" "}
        or call{" "}
        <a href={settings.phoneHref} className={`link-underline whitespace-nowrap font-semibold ${dark ? "text-gold" : "text-terra-deep"}`}>
          {settings.phone}
        </a>
        . The office will share details and dates.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <a href={`mailto:${settings.email}?subject=${encodeURIComponent(subject)}`} className={dark ? "btn btn-gold" : "btn btn-ink"}>
          Email the office
        </a>
        <a href={settings.phoneHref} className={`btn ring-1 ${dark ? "text-ivory ring-ivory/30 hover:bg-ivory/10" : "bg-ivory text-ink ring-ink/15 hover:bg-gold"}`}>
          Call {settings.phone}
        </a>
      </div>
    </div>
  );
}
