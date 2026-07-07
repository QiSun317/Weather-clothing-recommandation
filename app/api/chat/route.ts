import { NextResponse } from "next/server";
import { aiChat, hasApiKey } from "@/lib/claude";
import { ruleChat } from "@/lib/fallback";
import { requireHuman } from "@/lib/turnstile";
import {
  validateProfile,
  validateWeather,
  sanitizeCity,
  sanitizeMessages,
  looksLikeInjection,
  GUARD_REPLY,
} from "@/lib/guard";
import type { ChatRequest, ChatResponse } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  // 1. Human check (only blocks when TURNSTILE_ENFORCE=true)
  if (!requireHuman(req)) {
    return NextResponse.json({ error: "Human verification required.", needVerify: true }, { status: 403 });
  }

  // 2. Parse + validate input
  let body: ChatRequest;
  try {
    body = (await req.json()) as ChatRequest;
  } catch {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 });
  }

  const { profile, weather } = body || {};
  if (!validateProfile(profile) || !validateWeather(weather)) {
    return NextResponse.json({ error: "Missing or invalid weather / profile data." }, { status: 400 });
  }

  const city = sanitizeCity(body.city);
  const messages = sanitizeMessages(body.messages);
  if (messages.length === 0) {
    return NextResponse.json({ error: "No message provided." }, { status: 400 });
  }

  // 3. Prompt-injection guard: obvious hijack attempts get a safe redirect
  //    without ever reaching the model (saves cost + blocks the attempt).
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  if (lastUser && looksLikeInjection(lastUser.content)) {
    const res: ChatResponse = { reply: GUARD_REPLY, source: "guard" };
    return NextResponse.json(res);
  }

  // 4. With a key, use Claude; otherwise (or on error) fall back to rules.
  if (hasApiKey()) {
    try {
      const reply = await aiChat(profile, weather, messages, city);
      const res: ChatResponse = { reply, source: "ai" };
      return NextResponse.json(res);
    } catch (err) {
      console.error("[chat] Claude call failed, using rule fallback:", err);
      const res: ChatResponse = { reply: ruleChat(profile, weather, messages), source: "rule" };
      return NextResponse.json(res);
    }
  }

  const res: ChatResponse = { reply: ruleChat(profile, weather, messages), source: "rule" };
  return NextResponse.json(res);
}
