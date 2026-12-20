import { getWhatsOn } from "@/lib/content";
import WhatsOn from "./WhatsOn";
import Learn from "./home/Learn";
import Helpdesk from "./Helpdesk";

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
