import Link from "next/link";
import Image from "next/image";
import { features, nav, settings } from "@/content/site";
import NewsletterForm from "./NewsletterForm";
import { BrandIcon, type Brand } from "./ui/SocialIcons";

export default function Footer() {
  const s = settings.social;
  const follow: { name: Brand; label: string; href: string }[] = [
    { name: "whatsapp", label: "WhatsApp channel", href: s.whatsapp },
    { name: "youtube", label: "YouTube", href: s.youtube },
    { name: "instagram", label: "Instagram", href: s.instagram },
    { name: "facebook", label: "Facebook", href: s.facebook },
  ];
  return (
    <footer data-chrome className="on-night relative overflow-hidden bg-night pb-28 pt-24 text-ivory md:pb-12">
      {/* the three rivers settle into the footer */}
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-24 w-full" viewBox="0 0 1440 96" preserveAspectRatio="none" aria-hidden>
        <path d="M0,30 C300,70 520,0 760,40 S1200,80 1440,24" fill="none" stroke="#3e94b8" strokeWidth="2" opacity=".7" />
        <path d="M0,46 C260,10 560,80 820,44 S1180,10 1440,48" fill="none" stroke="#8ca43e" strokeWidth="2" opacity=".7" />
        <path d="M0,60 C340,40 600,30 880,58 S1260,70 1440,36" fill="none" stroke="#e6bc2e" strokeWidth="2" opacity=".8" />
      </svg>

      <div className="mx-auto grid max-w-[88rem] gap-14 px-5 md:grid-cols-12 md:px-8">
        <div className="grid gap-8 rounded-[2rem] bg-white/[0.05] p-6 ring-1 ring-ivory/10 md:col-span-12 md:grid-cols-2 md:items-center md:p-10">
          <div>
            <h2 className="font-display t-2">Stay in the loop</h2>
            <p className="mt-2 max-w-md text-ivory/70">Festival dates, program changes and mandir news, twice a month. No spam, unsubscribe any time.</p>
          </div>
          <NewsletterForm />
        </div>
        <div className="md:col-span-5">
          <div className="flex items-center gap-4">
            <Image src="/img/seal-white.png" alt="" width={72} height={72} className="h-[72px] w-auto" />
            <p className="font-display t-3 leading-tight">
              Brampton Triveni Mandir
              <span className="block text-base text-ivory/70">and Community Centre</span>
            </p>
          </div>
          <h2 className="mt-8 font-display text-lg text-gold-soft">Get the latest updates</h2>
          <p className="mt-1 max-w-sm text-ivory/75">Follow us so you never miss a festival date, a program change or a live stream.</p>
          <a href={s.whatsapp} target="_blank" rel="noreferrer" className="btn btn-gold mt-5 gap-2">
            <BrandIcon name="whatsapp" />
            Join our WhatsApp channel
          </a>
          <ul className="mt-5 flex gap-2.5" aria-label="Follow the mandir">
            {follow.map((f) => (
              <li key={f.name}>
                <a
                  href={f.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${settings.name} on ${f.label}`}
                  title={f.label}
                  className="grid h-11 w-11 place-items-center rounded-full bg-white/[0.07] ring-1 ring-ivory/15 transition-all hover:-translate-y-0.5 hover:bg-gold hover:text-ink"
                >
                  <BrandIcon name={f.name} />
                </a>
              </li>
            ))}
          </ul>
        
        </div>

        <div className="md:col-span-4">
          <h2 className="font-display text-lg text-gold-soft">Visit</h2>
          <a href={settings.mapsUrl} target="_blank" rel="noreferrer" className="link-underline mt-1 inline">
            {settings.address}
          </a>
          <p className="mt-1 text-ivory/80">{settings.hours.label}</p>
          <p className="text-ivory/80">Aarti at 8 am, 12 pm and 7 pm</p>
        </div>

        <div className="md:col-span-3">
          <h2 className="font-display text-lg text-gold-soft">Contact</h2>
          <a href={settings.phoneHref} className="link-underline">{settings.phone}</a>
          <br />
          <a href={`mailto:${settings.email}`} className="link-underline">{settings.email}</a>
          <p className="mt-4 text-sm text-ivory/70">
            Want to help?{" "}
            <a href={s.whatsappVolunteers} target="_blank" rel="noreferrer" className="link-underline">
              Join the volunteer channel
            </a>
          </p>
        </div>

        <div className="border-t border-ivory/15 pt-7 md:col-span-12">
          <nav aria-label="Footer">
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-ivory/75 md:justify-start">
              {nav.map((n) => (
                <li key={n.label}><Link href={n.href} className="hover:text-gold">{n.label}</Link></li>
              ))}
              <li><Link href="/halls" className="hover:text-gold">Hall rentals</Link></li>
              <li><Link href="/gallery" className="hover:text-gold">Gallery</Link></li>
              {features.world && <li><Link href="/world" className="hover:text-gold">3D world</Link></li>}
            </ul>
          </nav>
          {/* kept clear of the floating back-to-top and helpdesk buttons on the right */}
          <div className="mt-5 flex flex-col items-center gap-2 px-16 text-center text-sm text-ivory/55 md:flex-row md:justify-between md:pl-0 md:pr-20 md:text-left">
            <p>© {2026} {settings.fullName}</p>
            <a href={settings.developer.linkedin} target="_blank" rel="noreferrer" className="group inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 transition-colors hover:text-ivory">
              Thoughtfully designed and developed by <span className="font-semibold text-ivory">{settings.developer.name}</span>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white/[0.07] ring-1 ring-ivory/15 transition-colors group-hover:bg-gold group-hover:text-ink">
                <BrandIcon name="linkedin" className="h-3.5 w-3.5" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
