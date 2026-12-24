import { bonus, book, formatINR, gstPaise, totalPaise } from "@/content/book";

// What the buyer gets and pays, shown wherever a total appears. The price includes GST, so the tax is a note.
export function PriceBreakdown({ note }: { note?: string }) {
  return (
    <div>
      <div className="flex justify-between gap-4 text-ink-2">
        <span>{book.title} ebook</span>
        <span className="flex items-baseline gap-2">
          <s className="text-sm text-ink-3">{formatINR(book.mrpPaise)}</s>
          {formatINR(totalPaise)}
        </span>
      </div>
      <div className="mt-1.5 flex justify-between gap-4 text-ink-2">
        <span>Bonus: {bonus.short}</span>
        <span className="font-medium text-accent">Free</span>
      </div>
      <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3 text-lg font-semibold">
        <span>Total</span>
        <span>{formatINR(totalPaise)}</span>
      </div>
      <p className="annot mt-1">
        Includes {book.gstPercent}% GST ({formatINR(gstPaise)}).{note ? ` ${note}` : ""}
      </p>
    </div>
  );
}
