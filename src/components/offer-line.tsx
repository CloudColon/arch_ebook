import { Gift } from "@phosphor-icons/react/dist/ssr";
import { book } from "@/content/book";
import { OfferOnly, Price, SeatsLeft, WasPrice } from "./offer";

// The launch offer in one line: who it is for, the price against the struck price, the seats left and the gift.
// After the 100th paid order it shows the regular price with the gift.
export function OfferLine({ className = "" }: { className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-2 ${className}`}>
      <OfferOnly>
        <span className="border border-gold px-2 py-0.5 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-accent">{book.offer}</span>
      </OfferOnly>
      <span className="flex items-baseline gap-2">
        <b className="text-base text-accent">
          <Price />
        </b>
        <WasPrice className="text-ink-3" />
      </span>
      <SeatsLeft className="font-mono text-xs text-accent" />
      <span className="flex items-center gap-1.5">
        <Gift size={18} className="text-gold" weight="duotone" />
        with a bonus gift
      </span>
    </p>
  );
}
