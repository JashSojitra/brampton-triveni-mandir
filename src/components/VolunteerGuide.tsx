import Accordion from "@/components/ui/Accordion";
import SectionHead from "@/components/ui/SectionHead";
import VolunteerVideo from "@/components/VolunteerVideo";
import { settings } from "@/content/site";
import { wrapCls } from "@/lib/ui";

// Everything from the mandir's Virtual Volunteer Orientation, in the order a new volunteer needs it.

const steps = [
  { t: "Sign up", d: "Fill in the volunteer form once. That's all the paperwork." },
  { t: "Come", d: "Any time there's a program, or any day for daily sewa. See the times below." },
  { t: "Sign in and out", d: "Write your times in the volunteer log book at reception, and take a photo of it each time. You'll need this for hours, a reference or a certificate." },
  { t: "Check in", d: "Say hello to the pandits or the receptionist, introduce yourself and ask where help is needed." },
  { t: "Volunteer", d: "Follow the directions pandit ji or the receptionist gives you. That's it!" },
];

const roles = [
  {
    q: "Parking attendant: for people who like being outdoors",
    a: (
      <div className="space-y-3">
        <p>Keep cars moving safely when the mandir is busy. Positions include:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><b>Inside the parking lot:</b> watch for open spots and tell the person at the front gate when spaces free up. Make sure no one parks in the fire route or blocks the garbage pad.</li>
          <li><b>Front and back gates:</b> when it's busy, the front gate is entry only and the back gate is exit only. Ask devotees to park only in marked spots, not on the road.</li>
          <li><b>Overflow parking:</b> when the lot is full, direct cars to David Suzuki School (front and back lots), then McClure Public School on Parity Road, or Terramoto Park.</li>
          <li><b>Parity Road and the three-way intersection:</b> manage two-way traffic on the narrow road. Only take the intersection if you feel confident directing traffic.</li>
        </ul>
      </div>
    ),
  },
  {
    q: "Prashad station: flexible, great for seniors and daily sewa",
    a: (
      <div className="space-y-3">
        <p>Come whenever you have time, even every day.</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Sort prashad into basins and pack it into bags</li>
          <li>Keep the counter clean</li>
          <li>Share prashad with devotees (please wear traditional Indian attire for this)</li>
        </ul>
      </div>
    ),
  },
  {
    q: "Guidance team: for people who love meeting people",
    a: (
      <div className="space-y-3">
        <p>Big programs bring big crowds. The guidance team keeps everything flowing from the moment devotees arrive until they leave. It might feel like a simple job, but it keeps the whole mandir organised.</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><b>Stair greeters:</b> one volunteer on each floor welcomes devotees and guides them to the right side of the stairs. On busy days, when prashad is shared in the hallway, the flow changes. We'll tell you exactly what to do on the day.</li>
          <li><b>Hall Kailash line:</b> ask devotees if they're here for darshan or to sit. Those sitting go straight in on the far left. Those here for darshan follow the rows of chairs to line up. Please bring seniors, people with disabilities and pregnant devotees to the front of the line.</li>
        </ul>
        <p className="rounded-2xl bg-gold/20 p-4 text-ink"><b>Most important:</b> please don't leave your spot without arranging someone to replace you. One empty spot can disrupt the whole flow.</p>
      </div>
    ),
  },
  {
    q: "Hall set-up and clean-up: flexible timing",
    a: (
      <div className="space-y-3">
        <p>Come at <b>6:30 pm on Mondays and Tuesdays</b> or <b>9:30 am on Sundays</b>, or any time you're free. Just tell the receptionist you'd like to help in the hall.</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Sweep the hall</li>
          <li>Wipe the tables with a damp cloth</li>
          <li>Refill the water jugs from the fountain</li>
          <li>Set 8 cups on each table</li>
        </ul>
      </div>
    ),
  },
  {
    q: "Bhojan servers: right after aarti",
    a: (
      <div className="space-y-3">
        <p>Serve bhojan after the aarti at every mandir program. Come a little before aarti to get ready.</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Hand out plates and spoons</li>
          <li>Serve the food</li>
          <li>Wear a hair net and gloves (we provide them)</li>
        </ul>
      </div>
    ),
  },
  {
    q: "On the altar: traditional Indian attire required",
    a: (
      <div className="space-y-3">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Sweep, mop and wipe</li>
          <li>Collect flowers and prashad and take them to the packing station</li>
          <li>Help guide devotees</li>
        </ul>
        <p>Please wear traditional Indian attire when volunteering on the altar.</p>
      </div>
    ),
  },
];

export default function VolunteerGuide() {
  return (
    <section aria-labelledby="orientation" className="bg-sand py-24 md:py-32">
      <div className={wrapCls}>
        <SectionHead id="orientation" deva="सेवा" title="Volunteer Orientation" lede="Everything you need to start volunteering at Triveni: watch the short video, then follow five easy steps." />

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <VolunteerVideo id="nj9tgOUUxnY" title="Virtual Volunteer Orientation" />
          </div>
          <div className="lg:col-span-5">
            <h3 className="font-display t-2">Why volunteer?</h3>
            <ul className="mt-4 space-y-3 text-lg text-ink/85">
              <li className="flex gap-3"><span aria-hidden className="mt-2.5 h-2.5 w-2.5 shrink-0 rounded-full bg-ganga" />Meet like-minded people and make friends</li>
              <li className="flex gap-3"><span aria-hidden className="mt-2.5 h-2.5 w-2.5 shrink-0 rounded-full bg-leaf" />Complete your 40 hours of volunteer service</li>
              <li className="flex gap-3"><span aria-hidden className="mt-2.5 h-2.5 w-2.5 shrink-0 rounded-full bg-gold" />Perform sewa</li>
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={settings.volunteerForm} target="_blank" rel="noreferrer" className="btn btn-ink">Sign up to volunteer</a>
              <a href={settings.social.whatsappVolunteers} target="_blank" rel="noreferrer" className="btn bg-ivory text-ink hover:bg-white">Join the WhatsApp channel</a>
            </div>
          </div>
        </div>

        {/* five steps */}
        <h3 className="font-display t-2 mt-20">Five steps. It's that easy!</h3>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((s, i) => (
            <li key={s.t} className="relative rounded-[1.6rem] bg-ivory p-6 ring-1 ring-ink/8">
              <span className="font-display grid h-11 w-11 place-items-center rounded-full bg-night text-lg font-bold text-gold">{i + 1}</span>
              <p className="font-display mt-4 text-xl font-bold">{s.t}</p>
              <p className="mt-2 text-ink/75">{s.d}</p>
              {i === 0 && (
                <a href={settings.volunteerForm} target="_blank" rel="noreferrer" className="link-underline mt-3 inline-block font-semibold text-terra-deep">Open the form</a>
              )}
            </li>
          ))}
        </ol>

        {/* when to come */}
        <div className="on-night mt-6 grid gap-6 rounded-[2rem] bg-night p-7 text-ivory md:grid-cols-3 md:p-9">
          <div>
            <p className="font-display text-lg text-gold">Weekly programs</p>
            <p className="mt-2 text-ivory/85">Mondays and Tuesdays, 6:30 to 7:45 pm<br />Sunday mornings, 9:30 to 11:45 am</p>
          </div>
          <div>
            <p className="font-display text-lg text-gold">Monthly programs</p>
            <p className="mt-2 text-ivory/85">Purnima, Sundarkand Path and Mata ji Chowki</p>
          </div>
          <div>
            <p className="font-display text-lg text-gold">Festivals</p>
            <p className="mt-2 text-ivory/85">Sign-ups for special festival programs are posted in the volunteer WhatsApp channel, often as a poll.</p>
          </div>
        </div>

        {/* roles */}
        <div className="mt-20 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h3 className="font-display t-2">Volunteer roles</h3>
            <p className="mt-3 text-ink/75">Pick what suits you. On busy days we may ask you to switch roles, so please stay flexible.</p>
          </div>
          <div className="lg:col-span-8">
            <Accordion items={roles} />
          </div>
        </div>

        {/* guidelines and hours */}
        <div className="mt-20 grid gap-6 md:grid-cols-2">
          <div className="rounded-[2rem] bg-ivory p-7 ring-1 ring-ink/8 md:p-9">
            <h3 className="font-display t-2">Code of conduct</h3>
            <p className="mt-2 text-ink/70">Your conduct as a volunteer reflects Triveni's values: unity, love and respect.</p>
            <ul className="mt-5 list-disc space-y-2 pl-5 text-ink/85">
              <li>Stay kind and respectful at all times.</li>
              <li>Keep a vegetarian diet on days you come to volunteer.</li>
              <li>Wear traditional Indian attire when volunteering on the altar or sharing prashad.</li>
              <li>Be flexible and ready to help wherever you're needed.</li>
            </ul>
            <p className="mt-5 text-sm text-ink/70">Volunteers who are rude or disrespectful to devotees or the pandits will be asked not to volunteer again.</p>
          </div>
          <div className="rounded-[2rem] bg-gold/90 p-7 md:p-9">
            <h3 className="font-display t-2">Volunteer hours and certificates</h3>
            <ul className="mt-5 list-disc space-y-2 pl-5 text-ink/90">
              <li><b>Sign in and out every time</b> in the log book at reception, and take a photo for your records.</li>
              <li>Only time spent actually doing volunteer tasks counts as hours.</li>
              <li>A volunteer certificate can be provided on request. We'll ask to see your photos of the log.</li>
              <li>Incorrect or dishonest times mean a certificate can't be provided.</li>
            </ul>
            <p className="mt-5 text-sm text-ink/80">You never know when you'll need a reference, so make signing in and out a habit.</p>
          </div>
        </div>

        <div className="mt-14 text-center">
          <p className="font-display t-2">We hope you find joy through your sewa at Triveni.</p>
          <p className="mt-2 text-ink/75">We want to meet you! If you see us, say hi. Questions? Email <a className="link-underline font-semibold" href={`mailto:${settings.volunteerEmail}`}>{settings.volunteerEmail}</a> or call {settings.phone}.</p>
        </div>
      </div>
    </section>
  );
}
