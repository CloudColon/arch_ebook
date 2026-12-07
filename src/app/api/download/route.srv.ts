import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getOrder } from "@/server/orders";
import { BOOK_PDF_KEY, readDownloadToken } from "@/server/download";

// GET /api/download?t=<token>: the book PDF for a paid order, while its 24-hour link is valid.
export async function GET(req: Request) {
  const token = readDownloadToken(new URL(req.url).searchParams.get("t") ?? "");
  if (!token) return new NextResponse("This download link is not valid.", { status: 403 });
  if (token.expired) {
    return new NextResponse("This download link has expired. Links work for 24 hours after payment. Write to us with your order ID for a new one.", {
      status: 410,
    });
  }
  const order = await getOrder(token.orderId);
  if (order?.status !== "paid") return new NextResponse("This order is not paid.", { status: 403 });

  // BOOKS is unbound until R2 is enabled on the account (see wrangler.jsonc).
  const bucket = (await getCloudflareContext({ async: true })).env.BOOKS as R2Bucket | undefined;
  const file = await bucket?.get(BOOK_PDF_KEY);
  if (!file) {
    console.error(`[download] ${BOOK_PDF_KEY} missing (BOOKS bucket ${bucket ? "bound" : "not bound"})`);
    return new NextResponse("The download is not available right now. Please try again later.", { status: 503 });
  }
  return new NextResponse(file.body, {
    headers: {
      "content-type": "application/pdf",
      "content-length": String(file.size),
      "content-disposition": 'attachment; filename="KnowledgeBag-Architect-Interior.pdf"',
      "cache-control": "private, no-store",
    },
  });
}
