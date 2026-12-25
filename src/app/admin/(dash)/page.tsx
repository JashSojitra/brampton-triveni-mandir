import { Suspense } from "react";
import Link from "next/link";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import { counts, listPopups } from "@/lib/admin-data";
import { atLeast } from "@/lib/staff";
import { torontoToday } from "@/lib/content";
import { card, h1 } from "@/components/admin/ui";
import { instagramStatus } from "@/lib/instagram";

export const metadata = { title: "Overview" };

export default function Page() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Gate min="editor">
        {async (me) => {
          const [c, popups, ig] = await Promise.all([counts(), listPopups(), instagramStatus()]);
          const today = torontoToday();
          const live = popups.find((p) => p.active && (!p.ends_on || p.ends_on >= today));
          const tiles = [
            { n: c.events + c.notices, label: "events and notices live", href: "/admin/events" },
            { n: c.classes, label: "classes live", href: "/admin/classes" },
            { n: c.hidden, label: "hidden drafts", href: "/admin/events" },
          ];
          return (
            <>
              <h1 className={h1}>Namaste, {me.name.split(" ")[0]}</h1>
              <p className="mt-2 text-ink/70">Changes you save here show on the website straight away.</p>

              {ig.connected && !ig.needsRenewal && ig.reminderSoon && (
                <div className="mt-6 rounded-2xl bg-gold/20 p-5 ring-1 ring-gold/60">
                  <p className="font-semibold">Time to check the Instagram connection</p>
                  <p className="mt-1 text-sm text-ink/75">
                    The gallery reminder is due {ig.reminderDaysLeft <= 0 ? "now" : `in ${ig.reminderDaysLeft} days`}. Ask Jash to check it, then reset the timer on the <Link href="/admin/gallery" className="underline">Gallery</Link> page.
                  </p>
                </div>
              )}
              {ig.connected && ig.needsRenewal && (
                <div role="alert" className="mt-6 rounded-2xl bg-gold/20 p-5 ring-1 ring-gold/60">
                  <p className="font-semibold">The Instagram connection for the gallery needs renewing</p>
                  <p className="mt-1 text-sm text-ink/75">
                    {ig.lastError ? "Instagram stopped accepting the key." : `It runs out in ${ig.daysLeft} days.`} Ask Jash to generate a new Instagram key and paste it into Vercel as IG_TOKEN. The gallery keeps showing the last photos until then.
                  </p>
                </div>
              )}

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {tiles.map((t) => (
                  <Link key={t.label} href={t.href} className={`${card} transition-transform hover:-translate-y-0.5`}>
                    <p className="font-display text-4xl">{t.n}</p>
                    <p className="mt-1 text-ink/60">{t.label}</p>
                  </Link>
                ))}
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-2">
                <div className={card}>
                  <h2 className="font-display text-2xl">Add something new</h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href="/admin/items/new?kind=event" className="btn btn-gold !py-2.5 !text-sm">New event flyer</Link>
                    <Link href="/admin/items/new?kind=class" className="btn btn-ink !py-2.5 !text-sm">New class</Link>
                    <Link href="/admin/items/new?kind=notice" className="btn !py-2.5 !text-sm ring-1 ring-ink/15">New notice</Link>
                  </div>
                </div>
                <div className={card}>
                  <h2 className="font-display text-2xl">Popup</h2>
                  {live ? (
                    <p className="mt-2 text-ink/70">
                      <strong>{live.title}</strong> is showing to visitors{live.ends_on ? ` until ${new Date(live.ends_on + "T12:00").toLocaleDateString("en-CA", { month: "long", day: "numeric" })}` : ""}.
                    </p>
                  ) : (
                    <p className="mt-2 text-ink/70">No popup is running.</p>
                  )}
                  {atLeast(me.role, "admin") && (
                    <Link href="/admin/popup" className="mt-4 inline-block font-semibold text-terra-deep underline underline-offset-4">
                      {live ? "Edit the popup" : "Set one up"}
                    </Link>
                  )}
                </div>
              </div>

              {me.role === "super_admin" && c.requests > 0 && (
                <Link href="/admin/access" className={`${card} mt-4 flex items-center justify-between bg-gold/20`}>
                  <span className="font-semibold">
                    {c.requests} {c.requests === 1 ? "person is" : "people are"} waiting for access
                  </span>
                  <span className="font-semibold text-terra-deep">Review</span>
                </Link>
              )}
            </>
          );
        }}
      </Gate>
    </Suspense>
  );
}
