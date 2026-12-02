import { book, toc } from "@/content/book";
import { SectionMark } from "./section-mark";
import { Reveal } from "./motion";

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

// Where a project's hours go, stage by stage, and the chapter that takes each one over.
const stages = [
  {
    ch: 1,
    stage: "Client brief",
    before: "Meeting notes rewritten into a brief late in the evening. The gaps show up at the next meeting.",
    after: "Prompt 1.1 turns the same notes into a structured brief, an area programme and a list of open questions.",
  },
  {
    ch: 2,
    stage: "Site analysis",
    before: "Sun, wind, access and bye-laws checked one at a time, then summarised from memory.",
    after: "Prompt 2.1 sets out a site analysis and zoning strategy from your plot details.",
  },
  {
    ch: 3,
    stage: "Floor plans",
    before: "One layout drawn, then redrawn each time the client adds a room.",
    after: "Planning options from a room list, so you compare them before you draw.",
  },
  {
    ch: 4,
    stage: "Interiors",
    before: "A new concept and palette worked out from nothing for every client.",
    after: "Concepts, moodboard briefs and material palettes built from the client's style and budget.",
  },
  {
    ch: 8,
    stage: "Renders",
    before: "Image prompts by trial and error that never quite match the design.",
    after: "Render prompts that fix the lighting, mood, materials and season.",
  },
  {
    ch: 9,
    stage: "Documentation",
    before: "Specifications and schedules copied from the last project and corrected by hand.",
    after: "Specifications, schedules and approval checklists drafted for this project.",
  },
  {
    ch: 10,
    stage: "Presentation",
    before: "Explaining a design to a client who cannot read drawings.",
    after: "A presentation story and client emails that explain the design in plain words.",
  },
] as const;

// Drawn as a schedule on a drawing sheet: one row per stage, with the chapter reference in the first column.
export function Workflow() {
  return (
    <section id="workflow" className="border-b border-line bg-cream">
      <div className="mx-auto max-w-[1320px] px-4 py-20 md:px-8 md:py-28">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <Reveal className="md:col-span-7">
            <SectionMark n="I">The workflow</SectionMark>
            <h2 className="display mt-5 text-5xl leading-[1.04] md:text-6xl">Where the hours go</h2>
          </Reveal>
          <Reveal className="md:col-span-5" delay={0.1}>
            <p className="max-w-[46ch] leading-relaxed text-ink-2">
              Design is the work you trained for. The hours go on the writing around it: briefs, analyses, schedules, emails. {book.title} gives
              each of those stages a prompt that is ready to use.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="mt-12">
          <div className="border border-ink bg-sheet">
            <div className="hidden grid-cols-[5rem_11rem_1fr_1fr] border-b border-ink md:grid" aria-hidden>
              {["Chapter", "Stage", "Without the book", `With ${book.title}`].map((h, i) => (
                <p key={h} className={`annot px-5 py-3 ${i ? "border-l border-line" : ""} ${i === 3 ? "text-accent" : ""}`}>
                  {h}
                </p>
              ))}
            </div>
            <ol>
              {stages.map((s) => (
                <li
                  key={s.stage}
                  className="grid grid-cols-[3.5rem_1fr] border-b border-line last:border-b-0 md:grid-cols-[5rem_11rem_1fr_1fr]"
                >
                  <p className="row-span-3 px-4 py-5 font-display text-2xl font-semibold text-gold md:row-span-1 md:px-5" title={toc[s.ch - 1].title}>
                    {ROMAN[s.ch]}
                  </p>
                  <p className="px-4 pt-5 font-display text-xl font-semibold text-accent md:border-l md:border-line md:px-5 md:py-5">{s.stage}</p>
                  <p className="px-4 pt-2 text-[0.95rem] leading-relaxed text-ink-3 md:border-l md:border-line md:px-5 md:py-5">
                    <span className="annot mb-1 block md:hidden">Without the book</span>
                    {s.before}
                  </p>
                  <p className="px-4 pb-5 pt-3 text-[0.95rem] leading-relaxed text-ink md:border-l md:border-line md:px-5 md:py-5 md:shadow-[inset_3px_0_0_var(--gold)]">
                    <span className="annot mb-1 block text-accent md:hidden">With {book.title}</span>
                    {s.after}
                  </p>
                </li>
              ))}
            </ol>
          </div>
          <p className="mt-5 font-display text-2xl italic text-ink-2">The design stays yours. The prompts take the paperwork around it.</p>
        </Reveal>
      </div>
    </section>
  );
}
