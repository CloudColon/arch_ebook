import { Gift } from "@phosphor-icons/react/dist/ssr";
import { book, formatINR, totalPaise } from "@/content/book";

// The launch offer in one line: who it is for, the offer price against the struck price, and the gift.
export function OfferLine({ className = "" }: { className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-2 ${className}`}>
      <span className="border border-gold px-2 py-0.5 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-accent">{book.offer}</span>
      <span className="flex items-baseline gap-2">
        <b className="text-base text-accent">{formatINR(totalPaise)}</b>
        <s className="text-ink-3">{formatINR(book.mrpPaise)}</s>
      </span>
      <span className="flex items-center gap-1.5">
        <Gift size={18} className="text-gold" weight="duotone" />
        with a bonus gift
      </span>
    </p>
  );
}
