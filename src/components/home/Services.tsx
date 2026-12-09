import SectionHead from "../ui/SectionHead";
import { wrapCls } from "@/lib/ui";
import ArchPhoto from "../ui/ArchPhoto";
import { services, settings } from "@/content/site";

export default function Services() {
  return (
    <section aria-labelledby="pujas" className="bg-ivory py-28 md:py-36">
      <div className={`${wrapCls} grid gap-16 md:grid-cols-12`}>
        <div className="md:col-span-5">
          <SectionHead
            id="pujas"
            deva="पूजा और संस्कार"
            title="Pujas and sanskars"
            lede="Our pandits perform pujas at the mandir or in your home. Call the office to choose a date and we will guide you through what to bring."
          />
          <ArchPhoto src="/img/puja-closeup.webp" alt="Panditji performing a puja at the mandir" className="mt-12 hidden aspect-[3/4] w-[80%] md:block" />
        </div>
        <div className="md:col-span-7 md:pt-24">
          <ul className="border-t border-ink/15">
            {services.map((s) => (
              <li key={s.name} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-b border-ink/15 py-5">
                <h3 className="font-display text-[1.45rem] leading-tight transition-colors group-hover:text-terra-deep">{s.name}</h3>
                <p className={`text-right font-semibold ${s.price.startsWith("$") || s.price.includes("$") ? "text-ink" : "text-ink/55"}`}>{s.price}</p>
                <p className="col-span-2 text-[0.95rem] text-ink/65">{s.note}</p>
              </li>
            ))}
          </ul>
          <a href={settings.phoneHref} className="btn btn-ink mt-10">
            Call to book a puja
          </a>
        </div>
      </div>
    </section>
  );
}
