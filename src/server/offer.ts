import "server-only";
import { book, offerFor } from "@/content/book";
import { db } from "./orders";

// A seat is a paid order charged the offer price, so test payments at other amounts never use one up.
// Orders still pending when the 100th is paid keep their ₹599 price, so a few buyers past 100 can get it.
async function soldAtOffer() {
  const row = await (await db())
    .prepare("SELECT COUNT(*) AS n FROM orders WHERE json_extract(data, '$.status') = 'paid' AND json_extract(data, '$.amountPaise') = ?")
    .bind(book.offerPricePaise)
    .first<{ n: number }>();
  return row?.n ?? 0;
}

// Pages ask often, so each Worker instance reuses its last count for 30 seconds. New orders always count afresh.
let cached: { at: number; sold: number } | undefined;

export async function offerState({ fresh = false } = {}) {
  if (fresh || !cached || Date.now() - cached.at > 30_000) cached = { at: Date.now(), sold: await soldAtOffer() };
  return offerFor(cached.sold);
}
