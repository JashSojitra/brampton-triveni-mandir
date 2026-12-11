import Link from "next/link";
import Image from "next/image";
import { nav, settings } from "@/content/site";
import NewsletterForm from "./NewsletterForm";
import Deva from "./ui/Deva";

export default function Footer() {
  const s = settings.social;
  return (
    <footer className="on-night relative overflow-hidden bg-night pb-32 pt-24 text-ivory md:pb-14">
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
          <p className="mt-8">
            <Deva hi="सर्वे भवन्तु सुखिनः" light />
          </p>
        </div>

        <div className="space-y-5 md:col-span-4">
          <div>
            <h2 className="font-display text-lg text-gold-soft">Visit</h2>
            <a href={settings.mapsUrl} target="_blank" rel="noreferrer" className="link-underline mt-1 inline">
              {settings.address}
            </a>
            <p className="mt-1 text-ivory/80">{settings.hours.label}</p>
            <p className="text-ivory/80">Aarti at 8 am, 12 pm and 7 pm</p>
          </div>
          <div>
            <h2 className="font-display text-lg text-gold-soft">Contact</h2>
            <a href={settings.phoneHref} className="link-underline">{settings.phone}</a>
            <br />
            <a href={`mailto:${settings.email}`} className="link-underline">{settings.email}</a>
          </div>
        </div>

        <div className="md:col-span-3">
          <h2 className="font-display text-lg text-gold-soft">Stay close</h2>
          <ul className="mt-2 space-y-1.5">
            <li><a className="link-underline" href={s.whatsapp} target="_blank" rel="noreferrer">Mandir WhatsApp channel</a></li>
            <li><a className="link-underline" href={s.whatsappVolunteers} target="_blank" rel="noreferrer">Volunteer WhatsApp channel</a></li>
            <li><a className="link-underline" href={s.youtube} target="_blank" rel="noreferrer">YouTube</a></li>
            <li><a className="link-underline" href={s.instagram} target="_blank" rel="noreferrer">Instagram</a></li>
            <li><a className="link-underline" href={s.facebook} target="_blank" rel="noreferrer">Facebook</a></li>
          </ul>
        </div>

        <nav aria-label="Footer" className="border-t border-ivory/15 pt-8 md:col-span-12">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ivory/75">
            {nav.map((n) => (
              <li key={n.label}><Link href={n.href} className="hover:text-gold">{n.label}</Link></li>
            ))}
            <li><Link href="/halls" className="hover:text-gold">Hall rentals</Link></li>
            <li><Link href="/gallery" className="hover:text-gold">Gallery</Link></li>
            <li><Link href="/world" className="hover:text-gold">Sangam world</Link></li>
            <li className="ml-auto text-ivory/50">© {2026} Brampton Triveni Mandir</li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
