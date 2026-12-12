import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

export const SESSION_COOKIE = "unaids_session";

/** Chrome keeps a cookie for at most 400 days. Each visit refreshes it, and the saved password signs the device back in after that. */
export const SESSION_MAX_AGE = 60 * 60 * 24 * 400;

const FALLBACK_SECRET = "unaids-session-kian-9f3c1e7a4b28d6c0e5f1a9b4c7d2e8f0";
const FALLBACK_PASSWORDS = ["Shwe@1512", "Kaung@2899"];

function secret(): string {
  return process.env.UNAIDS_AUTH_SECRET || FALLBACK_SECRET;
}

function allowedPasswords(): string[] {
  const fromEnv = [process.env.UNAIDS_PASSWORD_1, process.env.UNAIDS_PASSWORD_2].filter(
    (value): value is string => typeof value === "string" && value.length > 0,
  );
  return fromEnv.length > 0 ? fromEnv : FALLBACK_PASSWORDS;
}

function sameText(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function passwordAllowed(password: string): boolean {
  const allowed = allowedPasswords();
  if (!secret() || allowed.length === 0) return false;
  return allowed.some((item) => sameText(item, password));
}

export function sessionToken(): string {
  const payload = "v1";
  const sig = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function isValidSession(token: string | undefined | null): boolean {
  if (!secret() || !token) return false;
  return sameText(token, sessionToken());
}

export function sessionCookieOptions(maxAge = SESSION_MAX_AGE) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export function requestAuthorized(request: Request): boolean {
  const header = request.headers.get("cookie");
  if (!header) return false;
  const prefix = `${SESSION_COOKIE}=`;
  const part = header
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(prefix));
  if (!part) return false;
  try {
    return isValidSession(decodeURIComponent(part.slice(prefix.length)));
  } catch {
    return false;
  }
}

export function unauthorizedResponse(): NextResponse {
  return NextResponse.json({ ok: false }, { status: 401 });
}
