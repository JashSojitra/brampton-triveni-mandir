import Link from "next/link";
import Image from "next/image";
import { features, nav, settings } from "@/content/site";
import NewsletterForm from "./NewsletterForm";
import Deva from "./ui/Deva";

export default function Footer() {
  const s = settings.social;
  return (
    <footer data-chrome className="on-night relative overflow-hidden bg-night pb-32 pt-24 text-ivory md:pb-14">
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
            {features.world && <li><Link href="/world" className="hover:text-gold">3D world</Link></li>}
            <li className="ml-auto text-ivory/50">© {2026} Brampton Triveni Mandir</li>
          </ul>
        </nav>

        <div className="flex flex-col items-center justify-center gap-3 border-t border-ivory/10 pt-8 text-center text-sm text-ivory/60 md:col-span-12">
          <p>
            Thoughtfully designed and developed by <span className="font-semibold text-ivory">Jash Sojitra</span>
          </p>
          <div className="flex items-center gap-2">
            <a href="https://github.com/JashSojitra" target="_blank" rel="noreferrer" aria-label="Jash Sojitra on GitHub" className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.06] ring-1 ring-ivory/15 transition-all hover:-translate-y-0.5 hover:bg-gold hover:text-ink">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden>
                <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
              </svg>
            </a>
            <a href="https://www.linkedin.com/in/jashsojitra/" target="_blank" rel="noreferrer" aria-label="Jash Sojitra on LinkedIn" className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.06] ring-1 ring-ivory/15 transition-all hover:-translate-y-0.5 hover:bg-gold hover:text-ink">
              <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill="currentColor" aria-hidden>
                <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3v-11zm6.5 0h3.83v1.5h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13v5.43h-4v-4.81c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.89h-4v-11z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
