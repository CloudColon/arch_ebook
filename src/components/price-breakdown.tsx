"use client";

import { bonus, book, formatINR, gstIn } from "@/content/book";
import { useOffer, WasPrice } from "./offer";

// What the buyer gets and pays, shown wherever a total appears. The price includes GST, so the tax is a note.
export function PriceBreakdown({ note }: { note?: string }) {
  const { pricePaise } = useOffer();
  return (
    <div>
      <div className="flex justify-between gap-4 text-ink-2">
        <span>{book.title} ebook</span>
        <span className="flex items-baseline gap-2">
          <WasPrice className="text-sm text-ink-3" />
          {formatINR(pricePaise)}
        </span>
      </div>
      <div className="mt-1.5 flex justify-between gap-4 text-ink-2">
        <span>Bonus: {bonus.short}</span>
        <span className="font-medium text-accent">Free</span>
      </div>
      <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3 text-lg font-semibold">
        <span>Total</span>
        <span>{formatINR(pricePaise)}</span>
      </div>
      <p className="annot mt-1">
        Includes {book.gstPercent}% GST ({formatINR(gstIn(pricePaise))}).{note ? ` ${note}` : ""}
      </p>
    </div>
  );
}
