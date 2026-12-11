import Opening from "@/components/home/Opening";
import RiverThread from "@/components/RiverThread";
import TodayStrip from "@/components/home/TodayStrip";
import WhatsOn from "@/components/WhatsOn";
import HighlightsHome from "@/components/home/HighlightsHome";
import ServicesHub from "@/components/home/ServicesHub";
import StoryTeaser from "@/components/home/StoryTeaser";
import GalleryMarquee from "@/components/home/GalleryMarquee";
import GiveBand from "@/components/home/GiveBand";

// The home page is a short highlight reel. Every section hands off to its own page for detail.
export default function Home() {
  return (
    <>
      <Opening />
      <RiverThread>
        <WhatsOn />
        <TodayStrip />
        <HighlightsHome />
        <ServicesHub />
        <StoryTeaser />
        <GalleryMarquee />
        <GiveBand />
      </RiverThread>
    </>
  );
}
