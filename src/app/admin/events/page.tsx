import { Suspense } from "react";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import ListBody from "../list-page";

export const metadata = { title: "Events and notices" };

export default function Page() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Gate min="editor">
        {(me) => (
          <ListBody
            me={me}
            title="Events and notices"
            intro="These flyers fill the events strip on the home, Events and Visit pages. Events with a date sort themselves by date and come down after the day; use the arrows for the rest."
            kinds={[
              { kind: "event", heading: "Events", add: "Add an event" },
              { kind: "notice", heading: "Notices and announcements", add: "Add a notice" },
            ]}
          />
        )}
      </Gate>
    </Suspense>
  );
}
