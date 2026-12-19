import { book, formatINR, gstPaise, totalPaise } from "@/content/book";

// Book price, GST on top and the total charged, shown wherever the buyer sees a total.
export function PriceBreakdown({ note }: { note?: string }) {
  return (
    <div>
      <div className="flex justify-between text-ink-2">
        <span>Ebook</span>
        <span>{formatINR(book.pricePaise)}</span>
      </div>
      <div className="mt-1.5 flex justify-between text-ink-2">
        <span>GST {book.gstPercent}%</span>
        <span>{formatINR(gstPaise)}</span>
      </div>
      <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3 text-lg font-semibold">
        <span>Total</span>
        <span>{formatINR(totalPaise)}</span>
      </div>
      {note && <p className="annot mt-1">{note}</p>}
    </div>
  );
}
