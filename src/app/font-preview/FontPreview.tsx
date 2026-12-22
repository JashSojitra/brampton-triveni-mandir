"use client";

import { useState } from "react";

const OPTIONS = [
  { name: "Manrope", note: "What the site uses now. Modern and geometric, a little techy." },
  { name: "DM Sans", note: "Clean and friendly, very easy on the eyes. A safe, polished choice." },
  { name: "Figtree", note: "Warm and rounded. Feels welcoming without looking childish." },
  { name: "Plus Jakarta Sans", note: "Modern with a touch of elegance. Slightly premium feel." },
  { name: "Mukta", note: "Made by an Indian type foundry, designed to sit beside Hindi. Gentle and natural." },
  { name: "Hind", note: "Also built for Latin and Devanagari together. Simple and very readable." },
  { name: "Source Sans 3", note: "A classic for long reading. Clear for seniors, a little more traditional." },
];

const stack = (n: string) => `"${n}", system-ui, sans-serif`;

function Sample({ font }: { font: string }) {
  return (
    <div style={{ fontFamily: stack(font) }} className="text-ink">
      {/* a section, like on the site */}
      <p className="font-deva text-2xl text-terra" lang="hi">साप्ताहिक कार्यक्रम</p>
      <h2 className="font-display t-2 mt-1">Every Week at the Mandir</h2>
      <p className="mt-3 max-w-xl text-lg leading-relaxed text-ink/75">
        Three weekly programs, each with its own katha read a little further every week. Everyone is welcome, and bhojan is served after aarti.
      </p>

      {/* nav and buttons */}
      <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-base font-semibold text-ink/80">
        <span>Visit</span><span>Events</span><span>Services</span><span>Learn</span><span>Get Involved</span><span>Stories</span>
      </div>
      <div className="mt-5 flex flex-wrap gap-2.5">
        <span className="btn btn-gold">Book a Hall</span>
        <span className="btn btn-ink">Plan Your Visit</span>
      </div>

      {/* an event card */}
      <div className="mt-8 grid gap-5 rounded-[1.6rem] bg-sand p-6 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="text-sm font-semibold text-terra-deep">Saturday, January 9, 6 to 8 pm</p>
          <h3 className="font-display mt-1 text-2xl leading-tight">Bhajan Jam</h3>
          <p className="mt-2 text-ink/75">The first Bhajan Jam of the year, led by Gauri Madhurie with a full band. Register by email to save your seat.</p>
        </div>
        <div className="self-end text-sm text-ink/70">
          <p className="font-semibold text-ink">Daily aarti</p>
          <p>8:00 am · 12:00 pm · 7:00 pm</p>
        </div>
      </div>

      {/* longer reading */}
      <p className="mt-8 max-w-[68ch] text-[1.05rem] leading-[1.75] text-ink/85">
        Triveni means the meeting of three rivers. Our story runs from Prayag in India, through Bartica in Guyana, to Brampton, where families from many homelands gather every week to pray, learn and serve together. Classes in music, dance, language and dharma run all year at Triveni Vidya.
      </p>
      <p className="mt-4 text-sm text-ink/60">20 Daviselm Drive, Brampton, Ontario L6X 0E6 · 905-450-3451 · info@trivenimandir.ca</p>
    </div>
  );
}

export default function FontPreview() {
  const [pick, setPick] = useState(OPTIONS[0].name);
  const current = OPTIONS.find((o) => o.name === pick)!;
  return (
    <main className="min-h-screen bg-ivory pb-24">
      <header className="bg-night px-5 pb-10 pt-12 text-ivory md:px-10">
        <div className="mx-auto max-w-4xl">
          <p className="text-sm font-semibold text-gold-soft">Brampton Triveni Mandir website</p>
          <h1 className="font-display t-1 mt-2">Pick the Everyday Font</h1>
          <p className="mt-3 max-w-2xl text-ivory/80">
            This is the font for menus, paragraphs, buttons and times. The big headings (Fraunces) and the Hindi stay as they are. Tap each option to see the same page in it, then tell Jash your favourite.
          </p>
        </div>
      </header>

      {/* option picker */}
      <nav aria-label="Font options" className="sticky top-0 z-10 border-b border-ink/10 bg-ivory/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl gap-2 overflow-x-auto px-5 py-3 [scrollbar-width:none] md:px-10">
          {OPTIONS.map((o, i) => (
            <button
              key={o.name}
              type="button"
              onClick={() => setPick(o.name)}
              aria-pressed={pick === o.name}
              style={{ fontFamily: stack(o.name) }}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors ${
                pick === o.name ? "bg-ink text-ivory ring-ink" : "bg-white text-ink ring-ink/15 hover:ring-ink/40"
              }`}
            >
              {i + 1}. {o.name}
              {i === 0 ? " (now)" : ""}
            </button>
          ))}
        </div>
      </nav>

      <section className="mx-auto max-w-4xl px-5 pt-8 md:px-10">
        <p className="rounded-2xl bg-gold/20 px-4 py-3 text-sm text-ink/80">
          <strong>Option {OPTIONS.indexOf(current) + 1}: {current.name}.</strong> {current.note}
        </p>
        <div className="mt-8">
          <Sample font={current.name} />
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-4xl px-5 md:px-10">
        <h2 className="font-display t-2">All Options Side by Side</h2>
        <ul className="mt-6 grid gap-4">
          {OPTIONS.map((o, i) => (
            <li key={o.name}>
              <button type="button" onClick={() => { setPick(o.name); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="block w-full rounded-2xl bg-white p-5 text-left ring-1 ring-ink/10 transition-shadow hover:ring-ink/30">
                <p className="text-sm font-semibold text-terra-deep">{i + 1}. {o.name}{i === 0 ? " (what the site uses now)" : ""}</p>
                <p style={{ fontFamily: stack(o.name) }} className="mt-2 text-lg leading-relaxed text-ink/85">
                  Everyone is welcome at Sunday satsang, 9:30 am to 12 pm. Bhojan is served after aarti. Book a Hall · Get Involved · 905-450-3451
                </p>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
