import { FEEDS, subscribeLinks, type FeedKey } from "@/lib/calendar";
import { wrapCls } from "@/lib/ui";

const order: FeedKey[] = ["aarti", "programs"];

function Buttons({ k, dark }: { k: FeedKey; dark?: boolean }) {
  const l = subscribeLinks(k);
  const ghost = dark ? "btn btn-ghost-light" : "btn bg-ivory text-ink ring-1 ring-ink/15 hover:bg-gold-soft";
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      <a href={l.apple} className="btn btn-gold !px-4 !py-2 text-sm">iPhone or Mac</a>
      <a href={l.google} target="_blank" rel="noreferrer" className={`${ghost} !px-4 !py-2 text-sm`}>Google Calendar</a>
      <a href={l.outlook} target="_blank" rel="noreferrer" className={`${ghost} !px-4 !py-2 text-sm`}>Outlook</a>
    </div>
  );
}

/** Two calendar feeds people subscribe to once; they update by themselves when the mandir changes a time. */
export default function CalendarFeeds() {
  return (
    <section id="calendar" className={`${wrapCls} scroll-mt-28 py-20 md:py-28`}>
      <div className="max-w-2xl">
        <h2 className="font-display t-1">Put the mandir in your calendar</h2>
        <p className="t-lede mt-4 text-ink/75">
          Subscribe once and aarti times, weekly programs and events appear in your own phone or computer calendar. When the mandir changes a time, your calendar updates by itself.
        </p>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {order.map((k, i) => (
          <div key={k} className={`rounded-[2rem] p-7 md:p-9 ${i ? "on-night bg-night text-ivory" : "bg-sand text-ink"}`}>
            <h3 className="font-display text-2xl">{k === "aarti" ? "Daily aarti times" : "Programs and events"}</h3>
            <p className={`mt-2 ${i ? "text-ivory/75" : "text-ink/70"}`}>{FEEDS[k].blurb}</p>
            <Buttons k={k} dark={!!i} />
          </div>
        ))}
      </div>
      <p className="mt-6 max-w-2xl text-sm text-ink/60">
        On Android, use Google Calendar. To stop at any time, remove the calendar in your calendar app&apos;s settings.
      </p>
    </section>
  );
}
