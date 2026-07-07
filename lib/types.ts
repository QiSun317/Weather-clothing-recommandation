import type { Category } from "./clothing";
import type { WeatherNow } from "./weather";

export type Gender = "male" | "female" | "other";

export interface Profile {
  gender: Gender;
  age: number;
}

export interface ClothingItem {
  category: Category; // 决定用哪张图片
  name: string; // AI 给的具体名字，如「薄款针织开衫」
  reason: string; // 为什么推荐它
}

export interface Recommendation {
  summary: string; // 一句话总体建议
  feelsLike: string; // 体感描述
  items: ClothingItem[]; // 推荐单品
  tips: string[]; // 健康 / 出行小贴士
  source: "ai" | "rule"; // 这份推荐是 Claude 生成还是规则降级生成
}

export interface RecommendRequest {
  profile: Profile;
  weather: WeatherNow;
  city?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  profile: Profile;
  weather: WeatherNow;
  city?: string;
  messages: ChatMessage[];
}

export interface ChatResponse {
  reply: string;
  source: "ai" | "rule" | "guard";
}
