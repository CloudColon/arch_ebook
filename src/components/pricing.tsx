import { Check, Gift } from "@phosphor-icons/react/dist/ssr";
import { bonus, book, formatINR } from "@/content/book";
import { ClosedBook } from "./book-3d";
import { BuyButton } from "./cart";
import { OfferOnly, Price, SeatsLeft, WasPrice } from "./offer";
import { SectionMark } from "./section-mark";
import { Reveal } from "./motion";

const included = [
  `All ${book.chaptersCount} chapters, ${book.pages} pages`,
  "Read in the browser on phone, tablet or laptop",
  "A PDF copy by email, the link open for 24 hours",
  `Bonus gift: ${bonus.title} (${bonus.pages} pages, PDF)`,
  "Your reading place is remembered",
  "Corrections to this edition at no extra cost",
  "Access restored any time with your order ID",
];

// Pricing laid out as a drawing title block: one sheet, every fact in its own cell.
export function Pricing() {
  return (
    <section id="pricing" className="border-b border-line">
      <div className="mx-auto max-w-[1320px] px-4 py-20 md:px-8 md:py-28">
        <Reveal>
          <SectionMark n="VI">Pricing</SectionMark>
          <h2 className="display mt-5 text-5xl leading-[1.04] md:text-6xl">One edition, one price</h2>
          <p className="mt-4 max-w-[56ch] leading-relaxed text-ink-2">
            <OfferOnly otherwise="One price, with a bonus gift.">
              {book.offer}: {formatINR(book.offerPricePaise)} instead of {formatINR(book.mrpPaise)}, with a bonus gift.
            </OfferOnly>{" "}
            Pay once and read it for as long as you like.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-12">
          <div className="grid border border-accent bg-sheet outline outline-1 outline-offset-[6px] outline-gold/70 md:grid-cols-2 lg:grid-cols-12">
            <div className="flex items-center justify-center border-b border-accent bg-cream px-10 pb-14 pt-20 md:border-r lg:col-span-4 lg:border-b-0">
              <BookStack />
            </div>

            <div className="border-b border-accent p-8 md:p-10 lg:col-span-5 lg:border-b-0 lg:border-r">
              <p className="annot">Included</p>
              <ul className="mt-5 space-y-3.5">
                {included.map((x) => (
                  <li key={x} className="flex gap-3">
                    <Check size={18} className="mt-0.5 shrink-0 text-gold" weight="bold" />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid md:col-span-2 md:grid-cols-2 lg:col-span-3 lg:grid-cols-1">
              <div className="border-b border-accent p-8 md:border-b-0 md:border-r lg:border-b lg:border-r-0">
                <OfferOnly otherwise={<p className="annot">One price</p>}>
                  <p className="annot text-accent">{book.offer}</p>
                </OfferOnly>
                <p className="mt-3 flex items-baseline gap-3">
                  <span className="text-5xl font-bold tracking-tight text-accent lining-nums tabular-nums">
                    <Price />
                  </span>
                  <WasPrice className="text-lg text-ink-3" />
                </p>
                <SeatsLeft className="mt-2 inline-block border border-gold px-2 py-0.5 font-mono text-xs text-accent" />
                <p className="mt-2 text-sm text-ink-2">Inclusive of {book.gstPercent}% GST. The PDF links are emailed right after payment.</p>
                <p className="mt-5 flex items-start gap-3 border-t border-line pt-4 text-sm">
                  <Gift size={22} className="shrink-0 text-gold" weight="duotone" />
                  <span>
                    <b className="font-semibold text-accent">Free bonus gift</b>
                    <span className="block text-ink-2">{bonus.title}</span>
                  </span>
                </p>
              </div>
              <div className="flex flex-col justify-end gap-3 p-8">
                <BuyButton className="w-full" withPrice={false} />
                <p className="annot text-center">Secure online payment</p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// Three copies lying on the desk, seen from above. Each sits one book thickness (--t) higher than the last.
const STACK = [
  { turn: 0, x: "0%" },
  { turn: 5, x: "3%" },
  { turn: -3, x: "-2%" },
];

function BookStack() {
  return (
    <div className="w-36 md:w-40" style={{ perspective: 1400 }} role="img" aria-label="Three copies of the book, stacked">
      <div className="b3 relative [transform-style:preserve-3d] [transform:rotateX(56deg)_rotateZ(-30deg)]">
        <span
          className="absolute inset-[-6%] bg-[rgb(42_30_22/0.32)] blur-lg [transform:translateZ(calc(-1*var(--t)-1px))]"
          aria-hidden
        />
        {STACK.map((b, i) => (
          <ClosedBook
            key={i}
            className={i === 0 ? "" : "!absolute inset-0"}
            style={{ transform: `translateZ(calc(${i} * var(--t))) translateX(${b.x}) rotateZ(${b.turn}deg)` }}
          />
        ))}
      </div>
    </div>
  );
}
