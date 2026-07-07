import { NextResponse } from "next/server";
import { aiRecommend, hasApiKey } from "@/lib/claude";
import { ruleRecommend } from "@/lib/fallback";
import { requireHuman } from "@/lib/turnstile";
import { validateProfile, validateWeather, sanitizeCity } from "@/lib/guard";
import type { RecommendRequest } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  // 1. Human check (only blocks when TURNSTILE_ENFORCE=true)
  if (!requireHuman(req)) {
    return NextResponse.json({ error: "Human verification required.", needVerify: true }, { status: 403 });
  }

  // 2. Parse + validate input
  let body: RecommendRequest;
  try {
    body = (await req.json()) as RecommendRequest;
  } catch {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 });
  }

  const { profile, weather } = body || {};
  if (!validateProfile(profile) || !validateWeather(weather)) {
    return NextResponse.json({ error: "Missing or invalid weather / profile data." }, { status: 400 });
  }
  const city = sanitizeCity(body.city);

  // 3. With a key, use Claude; otherwise (or on error) fall back to rules.
  if (hasApiKey()) {
    try {
      const rec = await aiRecommend(profile, weather, city);
      if (rec.items.length === 0) {
        return NextResponse.json(ruleRecommend(profile, weather, city));
      }
      return NextResponse.json(rec);
    } catch (err) {
      console.error("[recommend] Claude call failed, using rule fallback:", err);
      return NextResponse.json(ruleRecommend(profile, weather, city));
    }
  }

  return NextResponse.json(ruleRecommend(profile, weather, city));
}
