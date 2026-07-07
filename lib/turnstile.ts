// Human verification with Cloudflare Turnstile.
// Server-side only. Flow: browser solves the widget -> POST /api/verify with the
// token -> we verify it with Cloudflare -> we set a short-lived, HMAC-signed
// cookie -> the /api/recommend and /api/chat routes trust that cookie.
//
// Defaults use Cloudflare's official TEST keys (the widget always passes) so the
// feature is visible with zero setup. In production set real keys AND
// TURNSTILE_ENFORCE=true to actually block bots.

import crypto from "node:crypto";

// Cloudflare test keys — always pass, safe to ship as defaults.
const TEST_SECRET = "1x0000000000000000000000000000000AA";

// Secret used to sign the verification cookie. Generated per-process if unset,
// which means cookies reset on restart — fine for local/demo. In production
// SESSION_SECRET MUST be set (and shared across all instances).
const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString("hex");

export const HUMAN_COOKIE = "wcr_human";
const TTL_MS = 30 * 60 * 1000; // 30 minutes

function turnstileSecret(): string {
  return process.env.TURNSTILE_SECRET_KEY || TEST_SECRET;
}

function sessionSecret(): string {
  return process.env.SESSION_SECRET || FALLBACK_SESSION_SECRET;
}

// When false (default), verification is wired and visible but does NOT block
// requests — the demo never bricks. Set TURNSTILE_ENFORCE=true in production.
export function turnstileEnforced(): boolean {
  return process.env.TURNSTILE_ENFORCE === "true";
}

// ---- signed cookie helpers ------------------------------------------------

function sign(value: string): string {
  const mac = crypto.createHmac("sha256", sessionSecret()).update(value).digest("base64url");
  return `${value}.${mac}`;
}

function unsign(signed: string): string | null {
  const i = signed.lastIndexOf(".");
  if (i < 0) return null;
  const value = signed.slice(0, i);
  const mac = signed.slice(i + 1);
  const expected = crypto.createHmac("sha256", sessionSecret()).update(value).digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return value;
}

export function issueHumanCookieValue(): string {
  return sign(String(Date.now() + TTL_MS));
}

export function cookieMaxAgeSeconds(): number {
  return Math.floor(TTL_MS / 1000);
}

function humanCookieValid(cookieVal: string | undefined): boolean {
  if (!cookieVal) return false;
  const value = unsign(cookieVal);
  if (!value) return false;
  const exp = parseInt(value, 10);
  return Number.isFinite(exp) && exp > Date.now();
}

// ---- request helpers ------------------------------------------------------

export function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    const k = part.slice(0, eq).trim();
    if (k === name) return decodeURIComponent(part.slice(eq + 1).trim());
  }
  return undefined;
}

export function clientIp(req: Request): string | undefined {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || undefined;
}

// ---- verification ---------------------------------------------------------

// Verify a Turnstile token against Cloudflare's siteverify endpoint.
export async function verifyTurnstileToken(token: string, ip?: string): Promise<boolean> {
  if (!token) return false;
  try {
    const body = new URLSearchParams();
    body.set("secret", turnstileSecret());
    body.set("response", token);
    if (ip) body.set("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
    });
    const j = await r.json();
    return !!j.success;
  } catch {
    return false;
  }
}

// Gate used by the protected API routes. Returns true if the request may proceed.
export function requireHuman(req: Request): boolean {
  if (!turnstileEnforced()) return true; // demo mode: visible but non-blocking
  return humanCookieValid(readCookie(req, HUMAN_COOKIE));
}
