import { getWhatsOn } from "@/lib/content";
import WhatsOn from "./WhatsOn";
import Learn from "./home/Learn";
import Helpdesk from "./Helpdesk";
import { NextEventCard, NextEventChip, type Special } from "./NextEvent";

// Server wrappers: read the flyers and classes the office manages in /admin, then hand them to the strips.
export async function WhatsOnLive(props: Omit<React.ComponentProps<typeof WhatsOn>, "data">) {
  const data = await getWhatsOn();
  return <WhatsOn {...props} data={data} />;
}

export async function LearnLive() {
  const { classes } = await getWhatsOn();
  return <Learn classes={classes} />;
}

export async function HelpdeskLive() {
  const { events, classes } = await getWhatsOn();
  return <Helpdesk live={{ events, classes }} />;
}

async function specials(): Promise<Special[]> {
  const { events, announcements } = await getWhatsOn();
  return [...events, ...announcements].filter((e) => e.startsAt).map((e) => ({ title: e.title, startsAt: e.startsAt!, endsAt: e.endsAt }));
}

export async function NextEventChipLive() {
  return <NextEventChip specials={await specials()} />;
}

export async function NextEventCardLive() {
  return <NextEventCard specials={await specials()} />;
}
