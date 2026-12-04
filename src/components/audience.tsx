import { audience, book } from "@/content/book";
import { SectionMark } from "./section-mark";
import { Reveal } from "./motion";

// Who the book is for, one line per reader: what they bring and what the prompts do for them.
export function Audience() {
  return (
    <section id="audience" className="border-b border-line bg-cream">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-4 py-20 md:grid-cols-12 md:px-8 md:py-28">
        <Reveal className="md:col-span-5">
          <SectionMark n="V">Who it&rsquo;s for</SectionMark>
          <h2 className="display mt-5 text-5xl leading-[1.04] md:text-6xl">Written for the people who draw, plan and build</h2>
          <p className="mt-6 max-w-[44ch] leading-relaxed text-ink-2">
            {book.title} follows a project from briefing and site analysis through design development, interiors, documentation, visualisation and
            delivery. Each of the 100 prompts gives you the purpose, the inputs to prepare, a copy-ready prompt, a sample output and tips to refine it.
          </p>
        </Reveal>
        <Reveal className="md:col-span-6 md:col-start-7" delay={0.1}>
          <ul className="divide-y divide-line border-y border-gold">
            {audience.helps.map((h) => (
              <li key={h.who} className="grid gap-1 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <p className="font-display text-xl font-semibold text-accent">{h.who}</p>
                <p className="leading-relaxed text-ink-2">{h.how}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
