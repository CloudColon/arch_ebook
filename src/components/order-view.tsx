import Link from "next/link";
import { CheckCircle, WarningCircle, Clock, EnvelopeSimple, Gift } from "@phosphor-icons/react/dist/ssr";
import { bonus, book, business, formatINR } from "@/content/book";

// Order outcome screen, shared by the real store (server order) and the static demo (browser order).
export type OrderSummary = { id: string; name: string; email: string; amountPaise: number; status: "pending" | "paid" | "failed" };

// Only the real store passes a download (the static demo has no PDF to sell).
export function OrderView({ order, download }: { order: OrderSummary; download?: { url: string; bonusUrl: string; expires: string; emailed: boolean } }) {
  if (order.status === "paid") {
    return (
      <div>
        <CheckCircle size={40} weight="light" />
        <h1 className="mt-6 display text-5xl leading-[1.05] md:text-5xl">Thank you, {order.name.split(" ")[0]}</h1>
        <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-ink-2">
          {book.title} is yours. It is unlocked in this browser now.
        </p>
        {download?.emailed && (
          <p className="mt-6 flex max-w-[60ch] items-start gap-3 border-l-[3px] border-gold bg-cream px-4 py-3 leading-relaxed">
            <EnvelopeSimple size={22} className="mt-0.5 shrink-0 text-accent" />
            <span>
              The PDF download links have been emailed to <b>{order.email}</b>. If you don&rsquo;t see it in a few minutes, check your spam
              folder.
            </span>
          </p>
        )}
        <div className="mt-10 grid border border-ink bg-sheet sm:grid-cols-3">
          <Cell k="Order ID" v={order.id} mono />
          <Cell k="Paid" v={formatINR(order.amountPaise)} />
          <Cell k="Email" v={order.email} />
        </div>
        <p className="mt-4 text-sm text-ink-2">
          Keep your order ID. To read on another device, use{" "}
          <Link href="/restore" className="underline underline-offset-4">
            Restore reading access
          </Link>
          .
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/read/1" className="btn btn-solid">
            Start reading
          </Link>
          {download && (
            <>
              <a href={download.url} className="btn btn-line">
                Download PDF
              </a>
              <a href={download.bonusUrl} className="btn btn-line">
                <Gift size={18} className="text-gold" weight="duotone" />
                Download bonus gift
              </a>
            </>
          )}
        </div>
        {download && (
          <p className="mt-3 text-sm text-ink-2">
            Your bonus gift is the {bonus.title}. The download links work until{" "}
            {new Date(download.expires).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} IST.
          </p>
        )}
      </div>
    );
  }

  const failed = order.status === "failed";
  return (
    <div>
      {failed ? <WarningCircle size={40} weight="light" /> : <Clock size={40} weight="light" />}
      <h1 className="mt-6 display text-5xl leading-[1.05]">{failed ? "Payment did not go through" : "Waiting for the bank"}</h1>
      <p className="mt-4 max-w-[52ch] leading-relaxed text-ink-2">
        {failed
          ? "No money was taken for this attempt. You can try again, or use a different payment method."
          : "We have not heard back from the bank yet. Refresh this page in a minute."}{" "}
        If your account was debited, write to{" "}
        <a href={`mailto:${business.email}?subject=Order ${order.id}`} className="underline underline-offset-4">
          {business.email}
        </a>{" "}
        with order ID <span className="font-mono">{order.id}</span>.
      </p>
      <Link href="/#pricing" className="btn btn-solid mt-8">
        Try again
      </Link>
    </div>
  );
}
function Cell({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="border-b border-ink p-5 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0">
      <p className="annot">{k}</p>
      <p className={`mt-1 break-all font-semibold ${mono ? "font-mono" : ""}`}>{v}</p>
    </div>
  );
}
