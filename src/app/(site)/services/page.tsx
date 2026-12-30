import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumb, servicesCatalog } from "@/lib/seo";
import Link from "next/link";
import Image from "@/components/ui/SiteImage";
import PageHero from "@/components/PageHero";
import RiverThread from "@/components/RiverThread";
import ServicesHub from "@/components/home/ServicesHub";
import Services from "@/components/home/Services";
import { wrapCls } from "@/lib/ui";
import { settings } from "@/content/site";

export const metadata: Metadata = { title: "Services", alternates: { canonical: "/services" }, description: "Hall rentals, pujas and sanskars, Vivah Sanskar, jyotish, Mata Ji Chowki and program sponsorship at Brampton Triveni Mandir." };

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={[breadcrumb("Services", "/services"), servicesCatalog()]} />
      <PageHero deva="सेवाएँ" title="Services" lede="Halls for your celebrations, pujas at the mandir or at home, jyotish, classes and more. Pick what you need below." image="/img/p/header-services-page.webp">
        <Link href="/halls" className="btn btn-gold">Book a Hall</Link>
        <a href={settings.phoneHref} className="btn btn-ghost-light">Call to book a puja</a>
      </PageHero>
      <RiverThread>
        <ServicesHub />
        <section aria-label="Hall rentals" className="bg-ivory pb-8">
          <div className={wrapCls}>
            <Link href="/halls" className="on-night group relative grid overflow-hidden rounded-[2rem] bg-night text-ivory md:grid-cols-2">
              <div className="relative min-h-[260px]"><Image src="/img/p/page-services-page-photo.webp" alt="" fill sizes="50vw" className="object-cover transition-transform duration-[1.2s] group-hover:scale-105" /></div>
              <div className="flex flex-col justify-center gap-4 p-8 md:p-12">
                <h2 className="font-display t-1">Planning a Wedding or Celebration?</h2>
                <p className="text-ivory/75">See Hall Kailash and Hall Vaikunth, what&apos;s included, and send a request in under a minute.</p>
                <span className="btn btn-gold w-fit">Explore the halls</span>
              </div>
            </Link>
          </div>
        </section>
        <Services />
      </RiverThread>
    </>
  );
}
