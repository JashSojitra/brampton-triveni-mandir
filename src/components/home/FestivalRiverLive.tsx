import FestivalRiver from "./FestivalRiver";
import { storiesByFestival } from "@/lib/stories";

/** The festival carousel, with each card linked to its newest published story. */
export default async function FestivalRiverLive(props: { showAllLink?: boolean }) {
  return <FestivalRiver {...props} stories={await storiesByFestival()} />;
}
