import { NextResponse } from "next/server";
import {
  verifyTurnstileToken,
  issueHumanCookieValue,
  cookieMaxAgeSeconds,
  clientIp,
  HUMAN_COOKIE,
} from "@/lib/turnstile";

export const runtime = "nodejs";

// The browser posts the Turnstile token here. On success we set a short-lived,
// HMAC-signed cookie that /api/recommend and /api/chat trust.
export async function POST(req: Request) {
  let token = "";
  try {
    const body = await req.json();
    token = typeof body?.token === "string" ? body.token : "";
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed request." }, { status: 400 });
  }

  const ok = await verifyTurnstileToken(token, clientIp(req));
  if (!ok) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(HUMAN_COOKIE, issueHumanCookieValue(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: cookieMaxAgeSeconds(),
  });
  return res;
}
