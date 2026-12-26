import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getOrder, recordDownload } from "@/server/orders";
import { DOWNLOAD_FILES, readDownloadToken, type DownloadFile } from "@/server/download";

// GET /api/download?t=<token>[&f=bonus]: the book PDF, or the bonus gift, for a paid order while its 48-hour link is valid.
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const which = (params.get("f") ?? "book") as DownloadFile;
  if (!Object.hasOwn(DOWNLOAD_FILES, which)) return new NextResponse("Not found", { status: 404 });
  const target = DOWNLOAD_FILES[which];
  const token = readDownloadToken(params.get("t") ?? "");
  if (!token) return new NextResponse("This download link is not valid.", { status: 403 });
  if (token.expired) {
    return new NextResponse("This download link has expired. Links work for 48 hours after payment. Write to us with your order ID for a new one.", {
      status: 410,
    });
  }
  const order = await getOrder(token.orderId);
  if (order?.status !== "paid") return new NextResponse("This order is not paid.", { status: 403 });

  // BOOKS is unbound until R2 is enabled on the account (see wrangler.jsonc).
  const bucket = (await getCloudflareContext({ async: true })).env.BOOKS as R2Bucket | undefined;
  const file = await bucket?.get(target.key);
  if (!file) {
    console.error(`[download] ${target.key} missing (BOOKS bucket ${bucket ? "bound" : "not bound"})`);
    return new NextResponse("The download is not available right now. Please try again later.", { status: 503 });
  }
  // Shown on /admin. A failed write is logged and never blocks a paid download.
  await recordDownload(order.id, which).catch((e) => console.error("[download] could not record", e));
  return new NextResponse(file.body, {
    headers: {
      "content-type": "application/pdf",
      "content-length": String(file.size),
      "content-disposition": `attachment; filename="${target.name}"`,
      "cache-control": "private, no-store",
    },
  });
}
