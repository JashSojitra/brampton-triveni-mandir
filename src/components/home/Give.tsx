import BookContact from "../ui/BookContact";
import SectionHead from "../ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import { settings, sponsorship } from "@/content/site";
import { Bell } from "../Header";
import CopyButton from "../ui/CopyButton";

export default function Give() {
  return (
    <section aria-labelledby="give" className="relative overflow-hidden bg-sand py-28 md:py-36">
      <div className={wrapCls}>
        <SectionHead
          id="give"
          deva="दान और सेवा"
          title="Keep the Diyas Burning"
          lede="The mandir runs on the generosity and seva of its community. Give, sponsor a program for someone you love, or join more than 1,500 volunteers."
        />

        <div className="mt-16 grid gap-6 lg:grid-cols-12">
          {/* Donate */}
          <div id="donate" className="on-night scroll-mt-28 rounded-[2rem] bg-night p-8 text-ivory md:p-10 lg:col-span-5">
            <Bell className="h-9 w-9 text-gold" />
            <h3 className="font-display t-2 mt-6">Donate</h3>
            <p className="mt-3 text-ivory/80">Send an Interac e-Transfer to the donations inbox, or give in person at reception to receive a tax receipt.</p>
            <div className="mt-6">
              <CopyButton value={settings.donationsEmail} label="donations email" toastTitle="E-transfer email copied" light />
            </div>
            <ol className="mt-6 space-y-2 text-sm text-ivory/75">
              <li><span className="mr-2 font-display text-gold">1</span>Copy the email above</li>
              <li><span className="mr-2 font-display text-gold">2</span>Send an Interac e-Transfer from your bank app</li>
              <li><span className="mr-2 font-display text-gold">3</span>For a tax receipt, email the office your full name and address, or call reception</li>
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`mailto:${settings.email}?subject=${encodeURIComponent("Donation receipt")}`} className="btn btn-gold">
                Email {settings.email}
              </a>
              <a href={settings.phoneHref} className="btn btn-ghost-light">
                Call {settings.phone}
              </a>
            </div>
            <p className="mt-4 text-sm text-ivory/65">Questions about a donation go to the office too.</p>
          </div>

          {/* Sponsor */}
          <div id="sponsor" className="scroll-mt-28 rounded-[2rem] bg-ivory p-8 md:p-10 lg:col-span-7">
            <h3 className="font-display t-2">Sponsor a Program</h3>
            <p className="mt-3 max-w-lg text-ink/75">
              Mark a birthday, anniversary or memory. Sponsors join Panditji for a special puja, serve Preeti Bhoj, and are honoured on the screen during the program.
            </p>
            <ul className="mt-8 divide-y divide-ink/12">
              {sponsorship.map((t) => (
                <li key={t.name} className="py-4">
                  <span className="font-display block text-xl">{t.name}</span>
                  <span className="text-base text-ink/65">{t.detail}</span>
                </li>
              ))}
            </ul>
            <BookContact subject="Sponsoring a program" what="sponsor a program" className="mt-6" />
          </div>

          {/* Volunteer */}
          <div id="volunteer" className="flex scroll-mt-28 flex-col justify-between gap-6 rounded-[2rem] bg-gold p-8 md:flex-row md:items-center md:p-10 lg:col-span-12">
            <div>
              <h3 className="font-display t-2">Volunteer with Us</h3>
              <p className="mt-2 max-w-xl text-ink/80">Cook for Annadaanam, help at festivals, run the livestream or teach a class. Youth and seniors groups meet regularly too.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={settings.social.whatsappVolunteers} target="_blank" rel="noreferrer" className="btn btn-ink">
                Join the volunteer channel
              </a>
              <a href={settings.volunteerForm} target="_blank" rel="noreferrer" className="btn bg-ivory text-ink hover:bg-white">
                Sign up to volunteer
              </a>
              <a href="/get-involved#orientation" className="btn bg-ivory/60 text-ink hover:bg-white">
                Watch the orientation
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
