import "server-only";
import crypto from "node:crypto";
import { bonus, book, business, formatINR } from "@/content/book";
import type { Order } from "./orders";
import { sendMail, smtpConfigured } from "./smtp";

// The book PDF and the bonus gift are sold as a 24-hour signed link: "<orderId>.<expiresAtSeconds>.<hmac>".
// One token covers both files; `f` picks which. The files live in the R2 bucket bound as BOOKS, never in public/,
// so they can only be fetched through /api/download.

export const DOWNLOAD_HOURS = 24;
export const DOWNLOAD_FILES = {
  book: { key: "ai-blueprint.pdf", name: "AI-Blueprint.pdf" },
  bonus: { key: "photo-editing-prompts.pdf", name: "Photo-Editing-Prompts.pdf" },
} as const;
export type DownloadFile = keyof typeof DOWNLOAD_FILES;

function sign(payload: string) {
  const s = process.env.ACCESS_SECRET;
  if (!s) throw new Error("ACCESS_SECRET is not set (see .env.local)");
  return crypto.createHmac("sha256", s).update(`download:${payload}`).digest("base64url");
}

// The link runs for 24 hours from the payment, so the order page and the email show the same expiry.
export function downloadExpiry(order: Order) {
  return new Date(new Date(order.paidAt ?? order.createdAt).getTime() + DOWNLOAD_HOURS * 3600_000);
}

export function downloadUrl(order: Order, origin: string, file: DownloadFile = "book") {
  const payload = `${order.id}.${Math.floor(downloadExpiry(order).getTime() / 1000)}`;
  return `${origin}/api/download?t=${encodeURIComponent(`${payload}.${sign(payload)}`)}${file === "book" ? "" : `&f=${file}`}`;
}

// The link for the order page, or undefined once the 24 hours are over.
export function activeDownload(order: Order, origin: string) {
  const expires = downloadExpiry(order);
  return expires.getTime() > Date.now()
    ? {
        url: downloadUrl(order, origin),
        bonusUrl: downloadUrl(order, origin, "bonus"),
        expires: expires.toISOString(),
        emailed: !!order.downloadEmailedAt,
      }
    : undefined;
}

export function readDownloadToken(token: string): { orderId: string; expired: boolean } | null {
  const [orderId, exp, sig] = token.split(".");
  if (!orderId || !exp || !sig) return null;
  const expected = sign(`${orderId}.${exp}`);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  return { orderId, expired: Date.now() / 1000 > Number(exp) };
}

const fmt = (d: Date) => d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) + " IST";

// Sends the download link from the GoDaddy mailbox (help@knowledgebag.in, see smtp.ts).
// Without SMTP settings it only logs the link, which is what local testing uses.
export async function emailDownloadLink(order: Order, origin: string) {
  const url = downloadUrl(order, origin);
  const bonusUrl = downloadUrl(order, origin, "bonus");
  const until = fmt(downloadExpiry(order));
  const subject = `Your ${book.title} download (order ${order.id})`;
  const text = [
    `Hi ${order.name.split(" ")[0]},`,
    "",
    `Thank you for buying ${book.title} (${formatINR(order.amountPaise)}). Download your PDF here:`,
    url,
    "",
    `Your bonus gift, ${bonus.title}:`,
    bonusUrl,
    "",
    `The links work until ${until}. Save the files to your device before then.`,
    `You can also keep reading online: ${origin}/read/1`,
    "",
    `Order ID: ${order.id}`,
    "Questions? Just reply to this email.",
    "",
    business.brand,
  ].join("\n");
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1d2131;max-width:520px">
<p>Hi ${esc(order.name.split(" ")[0])},</p>
<p>Thank you for buying <b>${esc(book.title)}</b> (${formatINR(order.amountPaise)}).</p>
<p><a href="${url}" style="display:inline-block;background:#1f2a5c;color:#f7f5ef;padding:12px 22px;text-decoration:none;font-weight:600">Download the PDF</a></p>
<p>Your bonus gift, <b>${esc(bonus.title)}</b>:<br><a href="${bonusUrl}" style="display:inline-block;margin-top:6px;border:1px solid #1f2a5c;color:#1f2a5c;padding:10px 20px;text-decoration:none;font-weight:600">Download the bonus gift</a></p>
<p style="color:#c0161d;font-weight:800;font-size:17px">The links work until ${until}. Save the files to your device before then.</p>
<p>You can also keep reading online: <a href="${origin}/read/1">${origin}/read/1</a></p>
<p style="color:#686c7b;font-size:13px">Order ID: ${order.id}<br>Questions? Just reply to this email.<br>${business.brand}</p>
</div>`;

  if (!smtpConfigured()) {
    console.log(`[download] SMTP not configured, email not sent. ${order.email} would get: ${url}`);
    return false;
  }
  try {
    await sendMail({ fromName: business.brand, to: order.email, subject, text, html });
    return true;
  } catch (e) {
    console.error("[download] email failed", order.id, e instanceof Error ? e.message : e);
    return false;
  }
}

function esc(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}
