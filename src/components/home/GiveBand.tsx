import Link from "next/link";
import SectionHead from "../ui/SectionHead";
import CopyButton from "../ui/CopyButton";
import { Bell } from "../Header";
import { wrapCls } from "@/lib/ui";
import { settings } from "@/content/site";

/** Three ways to give, each one tap from done. */
export default function GiveBand() {
  return (
    <section aria-labelledby="give-home" className="bg-ivory pb-24 pt-14 md:pb-32 md:pt-16">
      <div className={wrapCls}>
        <SectionHead id="give-home" deva="दान और सेवा" title="Keep the diyas burning" />
        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          <div className="on-night flex flex-col justify-between gap-8 rounded-[2rem] bg-night p-8 text-ivory">
            <div>
              <Bell className="h-9 w-9 text-gold" />
              <h3 className="font-display t-2 mt-5">Donate</h3>
              <p className="mt-2 text-ivory/75">Send an Interac e-Transfer, or give at reception for a tax receipt.</p>
            </div>
            <CopyButton value={settings.donationsEmail} label="donations email" toastTitle="E-transfer email copied" light />
          </div>
          <Link href="/get-involved#sponsor" className="group flex flex-col justify-between gap-8 rounded-[2rem] bg-gold p-8 transition-transform hover:-translate-y-1">
            <div>
              <p className="font-display text-[4.2rem] font-black leading-none tracking-[-0.05em]">$101</p>
              <h3 className="font-display t-2 mt-3">Sponsor a program</h3>
              <p className="mt-2 text-ink/80">Mark a birthday, anniversary or memory with a special puja and bhojan for all.</p>
            </div>
            <span className="font-semibold">
              <span className="link-underline">See sponsorship options</span>
            </span>
          </Link>
          <Link href="/get-involved#volunteer" className="group flex flex-col justify-between gap-8 rounded-[2rem] bg-sand p-8 transition-transform hover:-translate-y-1">
            <div>
              <p className="font-display text-[4.2rem] font-black leading-none tracking-[-0.05em] text-terra-deep">1,500+</p>
              <h3 className="font-display t-2 mt-3">Volunteer</h3>
              <p className="mt-2 text-ink/75">Cook for Annadaanam, help at festivals, run the livestream or teach a class.</p>
            </div>
            <span className="font-semibold">
              <span className="link-underline">Join the volunteers</span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
