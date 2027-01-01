import Opening from "@/components/home/Opening";
import RiverThread from "@/components/RiverThread";
import TodayStrip from "@/components/home/TodayStrip";
import { NextEventChipLive, WhatsOnLive as WhatsOn } from "@/components/Live";
import WeeklyHome from "@/components/home/WeeklyHome";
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
        {/* rises over the end of the fly-through, so the mandir hall leads straight into the events */}
        <WhatsOn between={<TodayStrip next={<NextEventChipLive />} />} className="relative z-10 -mt-[42svh] rounded-t-[2.4rem] shadow-[0_-40px_80px_-20px_rgba(7,24,36,.55)] md:rounded-t-[3rem]" />
        <WeeklyHome />
        <ServicesHub />
        <StoryTeaser />
        <GalleryMarquee />
        <GiveBand />
      </RiverThread>
    </>
  );
}
