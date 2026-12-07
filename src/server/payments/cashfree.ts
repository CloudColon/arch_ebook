import "server-only";
import crypto from "node:crypto";
import { book } from "@/content/book";
import { getOrder } from "../orders";
import type { PaymentProvider, PaymentResult } from "./types";

// Cashfree Payment Gateway, hosted checkout (PG API, https://www.cashfree.com/docs/api-reference/payments).
//
// 1. createPayment: the server creates a Cashfree order with our order ID and gets a payment_session_id.
//    The browser opens Cashfree's checkout with it (cashfree.js), and Cashfree sends the buyer back to
//    /api/payment/cashfree/callback?order_id=... when they finish.
// 2. verifyCallback: never trusts the return URL. It asks Cashfree for the order (GET /pg/orders/{id}) and
//    counts it as paid only when order_status is PAID and the amount matches ours.
// 3. The webhook (/api/payment/cashfree/webhook) does the same check, so a buyer who closes the tab after
//    paying still gets the book and the 24-hour PDF email.
//
// Env (Worker secrets in production, .dev.vars locally):
//   CASHFREE_CLIENT_ID, CASHFREE_CLIENT_SECRET   from the Cashfree dashboard (Developers > API keys)
//   CASHFREE_ENV                                 "sandbox" or "production" (default sandbox)

const API_VERSION = "2025-01-01";

function config() {
  const clientId = process.env.CASHFREE_CLIENT_ID ?? "";
  const clientSecret = process.env.CASHFREE_CLIENT_SECRET ?? "";
  if (!clientId || !clientSecret) throw new Error("Cashfree is not configured. Missing CASHFREE_CLIENT_ID or CASHFREE_CLIENT_SECRET");
  const mode = process.env.CASHFREE_ENV === "production" ? "production" : "sandbox";
  const base = mode === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";
  return { clientId, clientSecret, mode, base } as const;
}

async function api<T>(path: string, init: { method: "GET" | "POST"; body?: unknown }): Promise<T> {
  const c = config();
  const res = await fetch(`${c.base}${path}`, {
    method: init.method,
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "x-api-version": API_VERSION,
      "x-client-id": c.clientId,
      "x-client-secret": c.clientSecret,
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const json = (await res.json().catch(() => null)) as (T & { message?: string; code?: string }) | null;
  if (!res.ok || !json) throw new Error(`Cashfree ${init.method} ${path} failed: ${res.status} ${json?.code ?? ""} ${json?.message ?? ""}`);
  return json;
}

type CashfreeOrder = { order_id: string; cf_order_id: string; order_amount: number; order_status: string; payment_session_id: string };

// Fetch the order from Cashfree and turn it into our result. ACTIVE means no successful payment yet
// (the buyer backed out, or a UPI payment is still being confirmed), so it stays pending.
export async function cashfreeOrderStatus(orderId: string): Promise<PaymentResult> {
  const order = await getOrder(orderId);
  if (!order) throw new Error(`Cashfree: unknown order ${orderId}`);
  const cf = await api<CashfreeOrder>(`/orders/${encodeURIComponent(orderId)}`, { method: "GET" });
  if (Math.round(cf.order_amount * 100) !== order.amountPaise) {
    console.error(`[payment] cashfree amount mismatch on ${orderId}: ${cf.order_amount}`);
    return { orderId, status: "failed", providerRef: cf.cf_order_id };
  }
  const status = cf.order_status === "PAID" ? "paid" : cf.order_status === "ACTIVE" ? "pending" : "failed";
  return { orderId, status, providerRef: cf.cf_order_id };
}

// Webhook signature: Base64(HMAC-SHA256(x-webhook-timestamp + raw body, client secret)).
export function verifyCashfreeWebhook(rawBody: string, timestamp: string, signature: string) {
  if (!timestamp || !signature) return false;
  const expected = crypto.createHmac("sha256", config().clientSecret).update(timestamp + rawBody).digest();
  const given = Buffer.from(signature, "base64");
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

export const cashfreeProvider: PaymentProvider = {
  name: "cashfree",
  async createPayment(order, origin) {
    const { mode } = config();
    const https = origin.startsWith("https://");
    const cf = await api<CashfreeOrder>("/orders", {
      method: "POST",
      body: {
        order_id: order.id,
        order_amount: order.amountPaise / 100,
        order_currency: "INR",
        customer_details: {
          customer_id: order.id,
          customer_name: order.name,
          customer_email: order.email,
          customer_phone: order.phone.replace(/\D/g, "").slice(-10),
        },
        order_meta: {
          return_url: `${origin}/api/payment/cashfree/callback?order_id=${encodeURIComponent(order.id)}`,
          // Cashfree only calls https URLs, so local runs rely on the return URL alone.
          ...(https ? { notify_url: `${origin}/api/payment/cashfree/webhook` } : {}),
        },
        order_note: `${book.title} ebook`,
      },
    });
    return { kind: "cashfree", sessionId: cf.payment_session_id, mode };
  },
  async verifyCallback(params) {
    const orderId = params.get("order_id") ?? "";
    if (!orderId) throw new Error("Cashfree callback without order_id");
    return cashfreeOrderStatus(orderId);
  },
};
