import Image from "next/image";
import SectionHead from "@/components/ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import { halls } from "@/content/site";

const included = ["Venue rental", "Round tables, set for 8 to 10 guests each", "Bridal room", "Podium, on request"];
const addOns = ["Sound and video (in-house sound is required)", "Projector screens", "Table cloths and chair covers", "Catering and utensils", "Mandir sound operator"];
const required = ["Security, for events over 100 guests", "A refundable security deposit"];

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-3xl bg-ivory p-6 ring-1 ring-ink/10 md:p-8">
      <h3 className="font-display text-2xl">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-ink/80">
        {items.map((i) => (
          <li key={i} className="flex gap-3">
            <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-terra" />
            <span>{i}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Sizes, floor plans and what comes with a booking, from the mandir's event booking package. */
export default function HallDetails() {
  return (
    <section aria-labelledby="hall-details" className="bg-sand py-24 md:py-32">
      <div className={wrapCls}>
        <SectionHead id="hall-details" deva="उत्सव भवन" title="The Halls at a Glance" lede="Both halls have 18 ft ceilings, two main entrances and a tech room for sound and video." />
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {halls.map((h) => (
            <article key={h.name} className="overflow-hidden rounded-3xl bg-ivory ring-1 ring-ink/10">
              <div className="p-6 md:p-8">
                <h3 className="font-display t-2">{h.name}</h3>
                <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4">
                  {[
                    ["Size", h.specs.size],
                    ["Floor area", h.specs.area],
                    ["Ceiling", h.specs.ceiling],
                    ["Stage", h.specs.stage],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-sm font-semibold text-terra-deep">{k}</dt>
                      <dd className="mt-0.5 text-ink/85">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <a href={h.floorPlan} target="_blank" rel="noreferrer" className="block border-t border-ink/10 bg-[#fdf5ec] p-4" aria-label={`Open the ${h.name} floor plan`}>
                <Image src={h.floorPlan} alt={`${h.name} floor plan showing the stage, entrances, emergency exits and tech room`} width={1160} height={h.name.includes("Kailash") ? 990 : 905} sizes="(min-width: 768px) 45vw, 90vw" className="h-auto w-full" />
                <span className="mt-2 block text-center text-sm font-semibold text-terra-deep">Tap to see the full floor plan</span>
              </a>
            </article>
          ))}
        </div>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <List title="Included" items={included} />
          <List title="Add On" items={addOns} />
          <List title="Required" items={required} />
        </div>
      </div>
    </section>
  );
}
