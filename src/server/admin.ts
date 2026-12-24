import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";

// The owner's /admin page. The repo is public, so only a salted SHA-256 of the password is kept here; the
// password is long and random, which is what makes a fast hash safe. To change it, put a new salt and hash here.
const SALT = "648180c0cad364be3e739e9e70cf2f65";
const HASH = "77c8ac19a38eb9210dba8b091b9893d9843ccdf38cef59029fb47b41c0171eae";

export const ADMIN_COOKIE = "kb_admin";
const HOURS = 12;

export function passwordMatches(password: string) {
  const given = crypto.createHash("sha256").update(SALT + password).digest();
  return crypto.timingSafeEqual(given, Buffer.from(HASH, "hex"));
}

// The session cookie is "<expiresAtSeconds>.<hmac>", signed with ACCESS_SECRET like the reader and download tokens.
function sign(exp: string) {
  const s = process.env.ACCESS_SECRET;
  if (!s) throw new Error("ACCESS_SECRET is not set (see .env.local)");
  return crypto.createHmac("sha256", s).update(`admin:${exp}`).digest("base64url");
}

export function adminSession() {
  const exp = String(Math.floor(Date.now() / 1000) + HOURS * 3600);
  return {
    value: `${exp}.${sign(exp)}`,
    options: {
      httpOnly: true,
      sameSite: "strict" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: HOURS * 3600,
    },
  };
}

export async function isAdmin() {
  const raw = (await cookies()).get(ADMIN_COOKIE)?.value ?? "";
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || Date.now() / 1000 > Number(exp)) return false;
  const expected = sign(exp);
  return sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}
