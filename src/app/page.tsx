import Opening from "@/components/home/Opening";
import RiverThread from "@/components/RiverThread";
import Visit from "@/components/home/Visit";
import WeeklyRhythm from "@/components/home/WeeklyRhythm";
import Halls from "@/components/home/Halls";
import Services from "@/components/home/Services";
import Events from "@/components/home/Events";
import ServicesHub from "@/components/home/ServicesHub";
import Mandala from "@/components/home/Mandala";
import FestivalRiver from "@/components/home/FestivalRiver";
import Learn from "@/components/home/Learn";
import Story from "@/components/home/Story";
import Projects from "@/components/home/Projects";
import Gallery from "@/components/home/Gallery";
import WorldTeaser from "@/components/home/WorldTeaser";
import Give from "@/components/home/Give";

export default function Home() {
  return (
    <>
      <Opening />
      <RiverThread>
        <Visit />
        <Events />
        <WeeklyRhythm />
        <FestivalRiver />
        <ServicesHub />
        <Halls />
        <Services />
        <Learn />
        <Mandala />
        <Story />
        <Projects />
        <Gallery />
        <WorldTeaser />
        <Give />
      </RiverThread>
    </>
  );
}
