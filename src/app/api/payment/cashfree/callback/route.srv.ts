import { NextResponse } from "next/server";
import { cashfreeProvider } from "@/server/payments/cashfree";
import { settlePayment } from "@/server/payments/settle";
import { siteOrigin } from "@/server/site";

// Cashfree sends the buyer here after checkout (the return_url set when the order is created).
// The status is read from Cashfree itself, never from this URL.
export async function GET(req: Request) {
  try {
    const result = await cashfreeProvider.verifyCallback(new URL(req.url).searchParams);
    const order = await settlePayment(result, siteOrigin(req));
    if (!order) return NextResponse.redirect(new URL("/cart?payment=unknown", req.url), 303);
    return NextResponse.redirect(new URL(`/order/${order.id}`, req.url), 303);
  } catch (e) {
    console.error("[payment] cashfree callback failed", e);
    return NextResponse.redirect(new URL("/cart?payment=error", req.url), 303);
  }
}
