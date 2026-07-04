import { NextResponse } from "next/server";
import { aiChat, hasApiKey } from "@/lib/claude";
import { ruleChat } from "@/lib/fallback";
import type { ChatRequest, ChatResponse } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: ChatRequest;
  try {
    body = (await req.json()) as ChatRequest;
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  const { profile, weather, city, messages } = body || {};
  if (!profile || !weather || !Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "缺少必要的信息" }, { status: 400 });
  }

  if (hasApiKey()) {
    try {
      const reply = await aiChat(profile, weather, messages, city);
      const res: ChatResponse = { reply, source: "ai" };
      return NextResponse.json(res);
    } catch (err) {
      console.error("[chat] Claude 调用失败，使用规则降级：", err);
      const res: ChatResponse = { reply: ruleChat(profile, weather, messages), source: "rule" };
      return NextResponse.json(res);
    }
  }

  const res: ChatResponse = { reply: ruleChat(profile, weather, messages), source: "rule" };
  return NextResponse.json(res);
}
