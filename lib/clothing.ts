// 衣物分类：这是一个「精选分类图库」。每个分类对应 public/clothing/<category>.svg
// 一张固定的插画（必定加载、风格统一）。AI 只能从这个枚举里选分类，所以图片总能对上。

export type Category =
  | "tshirt"
  | "shirt"
  | "sweater"
  | "hoodie"
  | "jacket"
  | "coat"
  | "down"
  | "dress"
  | "skirt"
  | "shorts"
  | "trousers"
  | "shoes"
  | "boots"
  | "scarf"
  | "hat"
  | "umbrella";

export const CATEGORIES: Category[] = [
  "tshirt",
  "shirt",
  "sweater",
  "hoodie",
  "jacket",
  "coat",
  "down",
  "dress",
  "skirt",
  "shorts",
  "trousers",
  "shoes",
  "boots",
  "scarf",
  "hat",
  "umbrella",
];

export const CATEGORY_LABEL: Record<Category, string> = {
  tshirt: "T-Shirt",
  shirt: "Shirt",
  sweater: "Sweater / Knit",
  hoodie: "Hoodie",
  jacket: "Jacket",
  coat: "Coat",
  down: "Down Jacket",
  dress: "Dress",
  skirt: "Skirt",
  shorts: "Shorts",
  trousers: "Trousers",
  shoes: "Shoes",
  boots: "Boots",
  scarf: "Scarf",
  hat: "Hat",
  umbrella: "Umbrella",
};

export const CATEGORY_EMOJI: Record<Category, string> = {
  tshirt: "👕",
  shirt: "👔",
  sweater: "🧶",
  hoodie: "🧥",
  jacket: "🧥",
  coat: "🧥",
  down: "🧥",
  dress: "👗",
  skirt: "👚",
  shorts: "🩳",
  trousers: "👖",
  shoes: "👟",
  boots: "🥾",
  scarf: "🧣",
  hat: "🧢",
  umbrella: "☂️",
};

export function isCategory(x: unknown): x is Category {
  return typeof x === "string" && (CATEGORIES as string[]).includes(x);
}

// 拿到分类对应的插画路径
export function clothingImage(c: Category): string {
  return `/clothing/${c}.svg`;
}
