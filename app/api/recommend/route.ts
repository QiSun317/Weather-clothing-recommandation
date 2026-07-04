import { NextResponse } from "next/server";
import { aiRecommend, hasApiKey } from "@/lib/claude";
import { ruleRecommend } from "@/lib/fallback";
import type { RecommendRequest } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: RecommendRequest;
  try {
    body = (await req.json()) as RecommendRequest;
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  const { profile, weather, city } = body || {};
  if (!profile || !weather || typeof weather.apparentC !== "number") {
    return NextResponse.json({ error: "缺少必要的天气或用户信息" }, { status: 400 });
  }

  // 有 key 就用 Claude 生成；失败或没 key 就用规则降级。页面永远有结果。
  if (hasApiKey()) {
    try {
      const rec = await aiRecommend(profile, weather, city);
      // 万一模型没给出任何合法单品，兜底用规则
      if (rec.items.length === 0) {
        return NextResponse.json(ruleRecommend(profile, weather, city));
      }
      return NextResponse.json(rec);
    } catch (err) {
      console.error("[recommend] Claude 调用失败，使用规则降级：", err);
      return NextResponse.json(ruleRecommend(profile, weather, city));
    }
  }

  return NextResponse.json(ruleRecommend(profile, weather, city));
}
