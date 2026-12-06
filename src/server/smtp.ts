import "server-only";
import crypto from "node:crypto";

// Minimal SMTP client for Cloudflare Workers (TCP via cloudflare:sockets), enough to send one message through
// a mailbox provider. Written here rather than pulled from npm so no third-party package handles the password.
// Implicit TLS on port 465, AUTH LOGIN, one recipient, a text + HTML message.
//
// Env: SMTP_HOST (default smtpout.secureserver.net, GoDaddy), SMTP_PORT (default 465), SMTP_USER (the mailbox),
//      SMTP_PASSWORD (Worker secret). The From address must be SMTP_USER: GoDaddy refuses anything else, and
//      knowledgebag.in's DMARC policy (p=reject) rejects mail for it that does not come through GoDaddy.

type Socket = { readable: ReadableStream<Uint8Array>; writable: WritableStream<Uint8Array>; close(): Promise<void> };
type Connect = (a: { hostname: string; port: number }, o: { secureTransport: "on" | "off" | "starttls" }) => Socket;

export function smtpConfigured() {
  return !!(process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}

export type Mail = { fromName: string; to: string; subject: string; text: string; html: string };

export async function sendMail(mail: Mail) {
  const user = process.env.SMTP_USER ?? "";
  const pass = process.env.SMTP_PASSWORD ?? "";
  if (!user || !pass) throw new Error("SMTP is not configured. Missing SMTP_USER or SMTP_PASSWORD");
  const host = process.env.SMTP_HOST || "smtpout.secureserver.net";
  const port = Number(process.env.SMTP_PORT || 465);

  // Only the Workers runtime has this module; bundlers must leave the import alone.
  const { connect } = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ "cloudflare:sockets" as string)) as { connect: Connect };
  const socket = connect({ hostname: host, port }, { secureTransport: "on" });
  const session = new Session(socket);
  const timeout = setTimeout(() => socket.close().catch(() => {}), 20_000);
  try {
    await session.expect(220);
    await session.command(`EHLO ${user.split("@")[1]}`, 250);
    await session.command("AUTH LOGIN", 334);
    await session.command(b64(user), 334, "AUTH (user)");
    await session.command(b64(pass), 235, "AUTH (password)");
    await session.command(`MAIL FROM:<${user}>`, 250);
    await session.command(`RCPT TO:<${mail.to}>`, [250, 251]);
    await session.command("DATA", 354);
    await session.command(`${dotStuff(message(mail, user))}\r\n.`, 250, "message body");
    await session.command("QUIT", 221).catch(() => {});
  } finally {
    clearTimeout(timeout);
    await socket.close().catch(() => {});
  }
}

class Session {
  private reader: ReadableStreamDefaultReader<Uint8Array>;
  private writer: WritableStreamDefaultWriter<Uint8Array>;
  private buffer = "";
  private decoder = new TextDecoder();
  private encoder = new TextEncoder();

  constructor(socket: Socket) {
    this.reader = socket.readable.getReader();
    this.writer = socket.writable.getWriter();
  }

  // One reply, which may span lines ("250-..." continues, "250 ..." ends it).
  private async reply() {
    const lines: string[] = [];
    for (;;) {
      const nl = this.buffer.indexOf("\r\n");
      if (nl === -1) {
        const { value, done } = await this.reader.read();
        if (done) throw new Error(`SMTP connection closed${lines.length ? ` after: ${lines.join(" | ")}` : ""}`);
        this.buffer += this.decoder.decode(value, { stream: true });
        continue;
      }
      const line = this.buffer.slice(0, nl);
      this.buffer = this.buffer.slice(nl + 2);
      lines.push(line);
      if (line[3] !== "-") return { code: Number(line.slice(0, 3)), text: lines.join(" | ") };
    }
  }

  async expect(codes: number | number[], label?: string) {
    const ok = Array.isArray(codes) ? codes : [codes];
    const r = await this.reply();
    if (!ok.includes(r.code)) throw new Error(`SMTP ${label ?? "reply"} failed: ${r.text}`);
    return r;
  }

  async command(line: string, codes: number | number[], label?: string) {
    await this.writer.write(this.encoder.encode(`${line}\r\n`));
    return this.expect(codes, label ?? line.split(" ")[0]);
  }
}

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");
const wrap = (s: string) => s.replace(/.{1,76}/g, "$&\r\n").trimEnd();
// RFC 2047 for anything outside plain ASCII in a header.
const header = (s: string) => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${b64(s)}?=`);
// A line starting with "." inside DATA must be doubled, or the server takes it as the end of the message.
const dotStuff = (s: string) => s.replace(/^\./gm, "..");

function message(mail: Mail, from: string) {
  const boundary = `kb-${crypto.randomBytes(12).toString("hex")}`;
  const domain = from.split("@")[1];
  return [
    `From: ${header(mail.fromName)} <${from}>`,
    `To: <${mail.to}>`,
    `Reply-To: <${from}>`,
    `Subject: ${header(mail.subject)}`,
    `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrap(b64(mail.text)),
    `--${boundary}`,
    "Content-Type: text/html; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    wrap(b64(mail.html)),
    `--${boundary}--`,
  ].join("\r\n");
}
