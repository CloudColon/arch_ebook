import { Gift } from "@phosphor-icons/react/dist/ssr";
import { book, formatINR } from "@/content/book";
import { OfferOnly, Price, SeatsLeft, WasPrice } from "./offer";

// The launch offer as a gold-edged ticket under the hero buttons: who it is for and the seats left, the price
// against the struck price with the saving, and the free bonus gift. After the 100th paid order it shows the
// regular price with the gift.
export function OfferLine({ className = "" }: { className?: string }) {
  return (
    <div className={`max-w-[520px] border border-gold bg-gold/15 ${className}`}>
      <OfferOnly>
        <p className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-gold/70 px-4 py-2 font-mono text-[0.68rem] font-medium uppercase tracking-[0.1em] text-accent">
          <span>{book.offer}</span>
          <SeatsLeft className="font-semibold" />
        </p>
      </OfferOnly>
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 pt-3">
        <span className="text-[2rem] font-bold leading-none tracking-tight text-accent lining-nums tabular-nums">
          <Price />
        </span>
        <WasPrice className="text-lg text-ink-3" />
        <OfferOnly>
          <span className="bg-accent px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-on-accent">
            Save {formatINR(book.mrpPaise - book.offerPricePaise)}
          </span>
        </OfferOnly>
      </p>
      <p className="flex items-center gap-3 px-4 pb-3.5 pt-2.5">
        <Gift size={30} weight="duotone" className="shrink-0 text-accent" />
        <span className="text-[1.05rem] font-semibold leading-snug text-accent">
          <span className="mr-2 inline-block bg-gold px-1.5 py-px align-[0.12em] font-mono text-[0.68rem] uppercase tracking-[0.1em] text-ink">Free</span>
          Bonus Gift of Photo Editing Prompts
        </span>
      </p>
    </div>
  );
}
