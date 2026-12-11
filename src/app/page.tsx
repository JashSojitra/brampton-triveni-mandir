import Opening from "@/components/home/Opening";
import RiverThread from "@/components/RiverThread";
import TodayStrip from "@/components/home/TodayStrip";
import HighlightsHome from "@/components/home/HighlightsHome";
import ServicesHub from "@/components/home/ServicesHub";
import FestivalRiver from "@/components/home/FestivalRiver";
import StoryTeaser from "@/components/home/StoryTeaser";
import GalleryMarquee from "@/components/home/GalleryMarquee";
import GiveBand from "@/components/home/GiveBand";

// The home page is a short highlight reel. Every section hands off to its own page for detail.
export default function Home() {
  return (
    <>
      <Opening />
      <RiverThread>
        <TodayStrip />
        <HighlightsHome />
        <ServicesHub />
        <FestivalRiver showAllLink />
        <StoryTeaser />
        <GalleryMarquee />
        <GiveBand />
      </RiverThread>
    </>
  );
}
