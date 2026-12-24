import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminSession, passwordMatches } from "@/server/admin";

// POST /api/admin/login from the form on /admin: sets the 12-hour admin cookie, or sends the form back with an error.
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const password = String(form?.get("password") ?? "");
  if (!passwordMatches(password)) {
    await new Promise((r) => setTimeout(r, 800)); // slows guessing
    return NextResponse.redirect(new URL("/admin?e=1", req.url), 303);
  }
  const res = NextResponse.redirect(new URL("/admin", req.url), 303);
  const { value, options } = adminSession();
  res.cookies.set(ADMIN_COOKIE, value, options);
  return res;
}
