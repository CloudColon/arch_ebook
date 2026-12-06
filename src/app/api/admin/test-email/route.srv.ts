import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { business } from "@/content/book";
import { sendMail } from "@/server/smtp";

// POST /api/admin/test-email {"to": "..."} with header x-admin-token: checks that the mailbox can send.
// Off unless the ADMIN_TOKEN secret is set: `npx wrangler secret put ADMIN_TOKEN`, test, then
// `npx wrangler secret delete ADMIN_TOKEN` to switch it off again.
export async function POST(req: Request) {
  const token = process.env.ADMIN_TOKEN;
  const given = req.headers.get("x-admin-token") ?? "";
  if (!token || given.length !== token.length || !crypto.timingSafeEqual(Buffer.from(given), Buffer.from(token))) {
    return new NextResponse("Not found", { status: 404 });
  }
  const { to } = (await req.json().catch(() => ({}))) as { to?: string };
  if (!to || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return NextResponse.json({ ok: false, error: "Give a valid \"to\" address" }, { status: 400 });
  try {
    await sendMail({
      fromName: business.brand,
      to,
      subject: `${business.brand} test email`,
      text: `This is a test from ${business.domain}. If you can read it, download emails are working.`,
      html: `<p style="font-family:Arial,sans-serif">This is a test from <b>${business.domain}</b>. If you can read it, download emails are working.</p>`,
    });
    return NextResponse.json({ ok: true, from: process.env.SMTP_USER, to });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 502 });
  }
}
