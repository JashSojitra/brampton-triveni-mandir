import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumb } from "@/lib/seo";
import PageHero from "@/components/PageHero";
import RiverThread from "@/components/RiverThread";
import Give from "@/components/home/Give";
import VolunteerGuide from "@/components/VolunteerGuide";
import NewsletterForm from "@/components/NewsletterForm";
import SectionHead from "@/components/ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import { settings } from "@/content/site";

export const metadata: Metadata = { title: "Get Involved", alternates: { canonical: "/get-involved" }, description: "Donate, sponsor a program, volunteer, or join the youth and seniors groups at Brampton Triveni Mandir." };

export default function GetInvolvedPage() {
  return (
    <>
      <JsonLd data={breadcrumb("Get Involved", "/get-involved")} />
      <PageHero deva="दान और सेवा" title="Get Involved" lede="Give, sponsor a program for someone you love, or join more than 1,500 volunteers who keep Triveni running." image="/img/p/header-get-involved-page.webp">
        <a href="#donate" className="btn btn-gold">Donate</a>
        <a href="#sponsor" className="btn btn-ghost-light">Sponsor</a>
        <a href="#volunteer" className="btn btn-ghost-light">Volunteer</a>
      </PageHero>
      <RiverThread>
        <Give />
        <VolunteerGuide />
        <section aria-labelledby="groups" className="bg-ivory py-24 md:py-32">
          <div className={`${wrapCls} grid grid-cols-1 gap-6 md:grid-cols-2`}>
            <div className="md:col-span-2"><SectionHead id="groups" deva="दान और सेवा" title="Groups to Join" /></div>
            <div className="rounded-[2rem] bg-sand p-8">
              <h3 className="font-display t-2">Youth Group</h3>
              <p className="mt-2 text-ink/75">Young people who lead seva projects, help at festivals and run programs of their own.</p>
              <a href={`mailto:${settings.volunteerEmail}?subject=Youth%20group`} className="btn btn-ink mt-6">Ask about the youth group</a>
            </div>
            <div className="rounded-[2rem] bg-sand p-8">
              <h3 className="font-display t-2">Seniors Group</h3>
              <p className="mt-2 text-ink/75">A Sunday program at the mandir with light exercise, activities and good company.</p>
              <a href={`mailto:${settings.email}?subject=Seniors%20group`} className="btn btn-ink mt-6">Ask about the seniors group</a>
            </div>
            <div className="on-night grid grid-cols-1 gap-6 rounded-[2rem] bg-night p-6 text-ivory sm:p-8 md:col-span-2 md:grid-cols-2 md:items-center md:p-10">
              <div>
                <h3 className="font-display t-2">The Newsletter</h3>
                <p className="mt-2 text-ivory/70">Two emails a month with festival dates, program changes and mandir news.</p>
              </div>
              <NewsletterForm />
            </div>
          </div>
        </section>
      </RiverThread>
    </>
  );
}
