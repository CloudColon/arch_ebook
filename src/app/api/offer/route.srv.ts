import { NextResponse } from "next/server";
import { offerState } from "@/server/offer";

export const dynamic = "force-dynamic";

// GET /api/offer: the current price and how many offer seats are left, for the price shown on every page.
export async function GET() {
  return NextResponse.json(await offerState(), { headers: { "cache-control": "no-store" } });
}
