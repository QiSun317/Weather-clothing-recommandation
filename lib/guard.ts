// Input validation + prompt-injection defense for the API routes.

import type { Profile, ChatMessage } from "./types";
import type { WeatherNow } from "./weather";

// Remove ASCII control characters (0x00–0x1F and 0x7F) without embedding raw
// control bytes in the source.
function stripControl(s: string): string {
  let out = "";
  for (const ch of s) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 || code === 0x7f) {
      out += " ";
      continue;
    }
    out += ch;
  }
  return out;
}

// ---- structured-input validation ------------------------------------------

export function validateProfile(p: any): p is Profile {
  return (
    !!p &&
    (p.gender === "male" || p.gender === "female" || p.gender === "other") &&
    typeof p.age === "number" &&
    Number.isFinite(p.age) &&
    p.age >= 1 &&
    p.age <= 120
  );
}

export function validateWeather(w: any): w is WeatherNow {
  const num = (x: any) => typeof x === "number" && Number.isFinite(x);
  return (
    !!w &&
    num(w.tempC) &&
    num(w.apparentC) &&
    num(w.humidity) &&
    num(w.windKmh) &&
    num(w.precipitationMm) &&
    num(w.weatherCode)
  );
}

// City is free text from the user; keep it short and clean.
export function sanitizeCity(c: any): string | undefined {
  if (typeof c !== "string") return undefined;
  const clean = stripControl(c).trim().slice(0, 80);
  return clean || undefined;
}

// ---- chat text sanitization + injection heuristic -------------------------

const MAX_MESSAGE_LEN = 600;
const MAX_HISTORY = 12;

export function sanitizeText(s: any, max = MAX_MESSAGE_LEN): string {
  return stripControl(String(s ?? "")).trim().slice(0, max);
}

// Keep only the recent turns and clean each message.
export function sanitizeMessages(messages: any): ChatMessage[] {
  if (!Array.isArray(messages)) return [];
  return messages
    .slice(-MAX_HISTORY)
    .map((m: any): ChatMessage => ({
      role: m?.role === "assistant" ? "assistant" : "user",
      content: sanitizeText(m?.content),
    }))
    .filter((m) => m.content.length > 0);
}

// Heuristics for obvious prompt-injection / jailbreak / off-topic hijack
// attempts. A match returns a safe canned redirect instead of calling Claude.
const INJECTION_PATTERNS: RegExp[] = [
  /\b(ignore|disregard|forget|override)\b[\s\S]{0,40}\b(previous|prior|earlier|above|all|your)\b[\s\S]{0,20}\b(instruction|prompt|rule|context|message)/i,
  /\b(system|developer)\s*(prompt|message|instruction)/i,
  /\b(reveal|show|print|repeat|output|leak)\b[\s\S]{0,30}\b(prompt|instruction|system|rules?)/i,
  /\byou\s+are\s+now\b|\bact\s+as\b|\bpretend\s+to\s+be\b|\brole[-\s]?play\b|\bjailbreak\b|\bDAN\b/i,
  /\b(new|updated)\s+(instructions?|rules?|system)\b/i,
  // Chinese variants
  /忽略[\s\S]{0,10}(之前|上面|前面|所有)?[\s\S]{0,6}(指令|提示|规则|设定)/,
  /系统提示词?|系统指令|你现在是|扮演|越狱|无视(之前|上面)?的?(指令|规则)|泄露[\s\S]{0,6}(提示|指令)/,
];

export function looksLikeInjection(text: string): boolean {
  return INJECTION_PATTERNS.some((re) => re.test(text));
}

export const GUARD_REPLY =
  "I can only help with weather-appropriate clothing and staying comfortable and healthy. 🙂 " +
  "Try asking things like whether to wear a jacket, bring an umbrella, or how to dress for today's temperature.";
