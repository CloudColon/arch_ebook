import { NextResponse } from "next/server";
import { getOrder } from "@/server/orders";
import { cashfreeOrderStatus, verifyCashfreeWebhook } from "@/server/payments/cashfree";
import { settlePayment } from "@/server/payments/settle";
import { siteOrigin } from "@/server/site";

// Cashfree payment webhook (notify_url, also addable in the dashboard under Developers > Webhooks):
// https://knowledgebag.in/api/payment/cashfree/webhook
// Covers buyers who pay and close the tab before returning: the order is settled and the PDF link emailed.
export async function POST(req: Request) {
  const raw = await req.text();
  const ok = verifyCashfreeWebhook(raw, req.headers.get("x-webhook-timestamp") ?? "", req.headers.get("x-webhook-signature") ?? "");
  if (!ok) return new NextResponse("bad signature", { status: 401 });

  const orderId = (JSON.parse(raw) as { data?: { order?: { order_id?: string } } }).data?.order?.order_id;
  // Events without one of our orders (test pings, other integrations) are acknowledged and dropped.
  if (!orderId || !(await getOrder(orderId))) return NextResponse.json({ ok: true, ignored: true });
  try {
    // Re-read the order from Cashfree rather than trusting the event type, so a late failure event
    // can never undo a payment that already went through.
    await settlePayment(await cashfreeOrderStatus(orderId), siteOrigin(req));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[payment] cashfree webhook failed", e);
    // Non-2xx makes Cashfree retry later.
    return new NextResponse("error", { status: 500 });
  }
}
