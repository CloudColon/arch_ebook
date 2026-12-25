import { book, heroStats } from "@/content/book";
import { BuyButton } from "./cart";
import { OfferLine } from "./offer-line";
import { Reveal } from "./motion";
import { HeroBook } from "./hero-book";

// Hero: title on the left, the book on the right. The book tilts toward the pointer and opens on click.
// On a phone the title, figures, buy button and offer all fit in the first screen; the book follows below.
export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="relative mx-auto grid max-w-[1320px] items-center gap-12 px-4 pb-16 pt-6 sm:pt-10 md:grid-cols-12 md:gap-8 md:px-8 md:pb-20 md:pt-16 lg:min-h-[calc(100dvh-4rem)]">
        <div className="md:col-span-6">
          <Reveal>
            {/* .mark sets display outside Tailwind's layers, so the wrapper does the hiding on phones */}
            <div className="max-sm:hidden">
              <p className="mark">
                <span className="mark-rule" aria-hidden />
                <span>
                  A book by <span className="text-accent">{book.publisher}</span>
                </span>
              </p>
            </div>
            <h1 className="display whitespace-nowrap text-[2.6rem] uppercase leading-[0.95] sm:mt-7 sm:whitespace-normal sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl">
              {book.title}
            </h1>
            <p className="display mt-2 max-w-[24ch] text-[1.4rem] italic leading-tight text-accent sm:mt-4 md:text-3xl lg:text-4xl">{book.pageSubtitle}</p>
            <div className="mt-8 h-px w-24 bg-gold max-sm:hidden" aria-hidden />
            <dl className="mt-5 grid max-w-[640px] grid-cols-3 max-sm:border-y max-sm:border-line max-sm:py-3 sm:mt-8">
              {heroStats.map((s, i) => (
                <div key={s.label} className={`px-3 sm:px-6 ${i === 0 ? "pl-0 sm:pl-0" : "border-l border-line"}`}>
                  <dt>
                    <span className="display block text-3xl leading-none lining-nums sm:text-5xl lg:text-6xl">{s.figure}</span>
                    <span className="mt-1.5 block font-mono text-[0.66rem] uppercase tracking-[0.14em] text-ink sm:mt-3 sm:text-[0.72rem] sm:tracking-[0.16em]">
                      <span className="sm:hidden">{s.short}</span>
                      <span className="max-sm:hidden">{s.label}</span>
                    </span>
                  </dt>
                  <dd className="mt-2 text-[0.95rem] leading-snug text-ink-2 max-sm:hidden">{s.line}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 grid grid-cols-[1fr_auto] gap-2 sm:mt-9 sm:flex sm:flex-wrap sm:gap-3">
              <BuyButton />
              <a href="#sample" className="btn btn-line bg-paper/70">
                Look inside
              </a>
            </div>
            <OfferLine className="mt-4 sm:mt-6" />
          </Reveal>
        </div>

        <div className="relative mt-16 md:col-span-6 md:mt-0 lg:col-span-5 lg:col-start-8">
          <HeroBook />
        </div>
      </div>
    </section>
  );
}
