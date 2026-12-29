import SectionHead from "../ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import Link from "next/link";
import { AartiDial } from "../AartiClock";
import { settings } from "@/content/site";

export default function Visit({ next }: { next?: React.ReactNode }) {
  return (
    <section aria-labelledby="visit" className="relative bg-ivory py-28 md:py-36">
      <div className={`${wrapCls} grid items-center gap-16 md:grid-cols-12`}>
        <div className="md:col-span-7">
          <SectionHead
            id="visit"
            deva="स्वागतम्"
            title="Come as you are, any day of the week"
            lede="Everyone is welcome at Triveni. Walk in for darshan, stay for aarti, and share bhojan after the weekly programs."
          />
          <dl className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            <div>
              <dt className="font-display text-lg text-terra-deep">Open</dt>
              <dd className="mt-1">Every day, 8 am to 9 pm</dd>
            </div>
            <div>
              <dt className="font-display text-lg text-terra-deep">Aarti</dt>
              <dd className="mt-1">8 am, 12 pm and 7 pm daily</dd>
            </div>
            <div>
              <dt className="font-display text-lg text-terra-deep">Find us</dt>
              <dd className="mt-1">
                <a href={settings.mapsUrl} target="_blank" rel="noreferrer" className="link-underline">
                  {settings.address}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-display text-lg text-terra-deep">Call or write</dt>
              <dd className="mt-1">
                <a href={settings.phoneHref} className="link-underline">{settings.phone}</a>
                <br />
                <a href={`mailto:${settings.email}`} className="link-underline">{settings.email}</a>
              </dd>
            </div>
          </dl>
          <p className="mt-10 max-w-lg rounded-2xl bg-sand px-5 py-4 text-base text-ink/80">
            First time here? Please remove your shoes at the shoe room, dress modestly, and keep phones on silent in the mandir hall.
          </p>
        </div>
        <div className="md:col-span-5">
          <AartiDial />
          <p className="mt-4 text-center text-sm text-ink/60">The ring fills through the day. Each dot is an aarti.</p>
          <p className="mt-2 text-center text-sm">
            <Link href="/events#calendar" className="link-underline font-semibold text-terra-deep">Get aarti times in your phone&apos;s calendar</Link>
          </p>
          {next}
        </div>
      </div>
    </section>
  );
}
