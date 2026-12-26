import "server-only";
import crypto from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Orders live in Cloudflare D1 (binding DB, schema in migrations/). Each row holds the order as JSON;
// `next dev` and `wrangler dev` use a local D1 file under .wrangler/.

export type OrderStatus = "pending" | "paid" | "failed";

export type Order = {
  id: string;
  bookId: string;
  amountPaise: number;
  name: string;
  email: string;
  phone: string;
  status: OrderStatus;
  provider: string;
  providerRef?: string;
  providerTxnRef?: string; // ICICI TxnRefNo of the latest payment attempt
  createdAt: string;
  paidAt?: string;
  termsAcceptedAt?: string; // when the buyer ticked the checkout checkbox
  downloadEmailedAt?: string; // when the 48-hour PDF link was emailed
  termsVersion?: string; // the terms' "last updated" date they agreed to
  downloads?: { file: "book" | "bonus"; at: string }[]; // one entry per PDF served through /api/download
};

export async function db() {
  return (await getCloudflareContext({ async: true })).env.DB;
}

export function newOrderId() {
  // Short, readable, hard to guess: KB-7F3K9Q2M
  return "KB-" + crypto.randomBytes(6).toString("base64url").toUpperCase().replace(/[^A-Z0-9]/g, "X").slice(0, 8);
}

export async function createOrder(o: Omit<Order, "id" | "status" | "createdAt">) {
  const order: Order = { ...o, id: newOrderId(), status: "pending", createdAt: new Date().toISOString() };
  await (await db())
    .prepare("INSERT INTO orders (id, email, data, created_at) VALUES (?, ?, ?, ?)")
    .bind(order.id, order.email, JSON.stringify(order), order.createdAt)
    .run();
  return order;
}

export async function getOrder(id: string) {
  const row = await (await db()).prepare("SELECT data FROM orders WHERE id = ?").bind(id).first<{ data: string }>();
  return row ? (JSON.parse(row.data) as Order) : undefined;
}

// json_patch merges in one statement, so two gateway callbacks cannot overwrite each other's fields.
export async function updateOrder(id: string, patch: Partial<Order>) {
  const row = await (await db())
    .prepare("UPDATE orders SET data = json_patch(data, ?) WHERE id = ? RETURNING data")
    .bind(JSON.stringify(patch), id)
    .first<{ data: string }>();
  return row ? (JSON.parse(row.data) as Order) : undefined;
}

// Appends in one statement, so the book and the bonus fetched together cannot overwrite each other's entry
// (json_patch, used by updateOrder, replaces arrays whole). json_insert creates the array on the first download.
export async function recordDownload(id: string, file: "book" | "bonus") {
  await (await db())
    .prepare("UPDATE orders SET data = json_insert(data, '$.downloads[#]', json(?)) WHERE id = ?")
    .bind(JSON.stringify({ file, at: new Date().toISOString() }), id)
    .run();
}

export async function listOrders(limit = 1000) {
  const { results } = await (await db())
    .prepare("SELECT data FROM orders ORDER BY created_at DESC LIMIT ?")
    .bind(limit)
    .all<{ data: string }>();
  return results.map((r) => JSON.parse(r.data) as Order);
}
