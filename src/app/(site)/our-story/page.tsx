import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumb } from "@/lib/seo";
import PageHero from "@/components/PageHero";
import RiverThread from "@/components/RiverThread";
import Story from "@/components/home/Story";
import Mandala from "@/components/home/Mandala";
import Projects from "@/components/home/Projects";

export const metadata: Metadata = { title: "Our Story", alternates: { canonical: "/our-story" }, description: "The meaning of Triveni, our founders and spiritual leaders, Project Saundaryam and the 50 ft Shiva murti in Guyana." };

export default function OurStoryPage() {
  return (
    <>
      <JsonLd data={breadcrumb("Our Story", "/our-story")} />
      <PageHero deva="त्रिवेणी संगम" title="Our Story" lede="Triveni means the meeting of three rivers. Ours runs from Prayag in India, through Bartica in Guyana, to Brampton." image="/img/p/header-our-story-page.webp" />
      <RiverThread>
        <Story />
        <Mandala />
        <Projects />
      </RiverThread>
    </>
  );
}
