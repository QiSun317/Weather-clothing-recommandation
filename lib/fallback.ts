// Rule-based fallback: when no Claude API key is set, build a sensible,
// health-first outfit recommendation and chat reply from the feels-like
// temperature + weather + user info. Guarantees the page always works.

import type { Category } from "./clothing";
import type { Profile, Recommendation, ClothingItem, ChatMessage } from "./types";
import type { WeatherNow } from "./weather";
import { describeWeather, feelsLikeText, isWet, isSnow } from "./weather";

interface Layer {
  category: Category;
  name: string;
  reason: string;
}

// Pick a base outfit from the feels-like temperature
function baseOutfit(apparent: number, gender: Profile["gender"]): Layer[] {
  const preferSkirt = gender === "female";
  if (apparent >= 30) {
    return [
      { category: "tshirt", name: "Breathable T-shirt", reason: "It's hot out — loose, breathable fabric helps you stay cool and wick sweat." },
      preferSkirt
        ? { category: "skirt", name: "Light skirt", reason: "Airy and cool for a hot day out." }
        : { category: "shorts", name: "Quick-dry shorts", reason: "Airy and cool for a hot day out." },
      { category: "hat", name: "Sun hat", reason: "Blocks strong sun to help prevent sunburn and heatstroke." },
    ];
  }
  if (apparent >= 25) {
    return [
      { category: "tshirt", name: "Cotton tee", reason: "On the warm side — a tee keeps you fresh and comfy." },
      preferSkirt
        ? { category: "dress", name: "Summer dress", reason: "One-and-done: cool and stylish at once." }
        : { category: "shorts", name: "Casual shorts", reason: "Light and cool." },
    ];
  }
  if (apparent >= 20) {
    return [
      { category: "shirt", name: "Light shirt", reason: "Pleasant temperature — a thin shirt works morning and evening." },
      { category: "trousers", name: "Casual trousers", reason: "Comfortable out — trousers are the safe, versatile pick." },
    ];
  }
  if (apparent >= 15) {
    return [
      { category: "shirt", name: "Long-sleeve shirt", reason: "A bit cool — long sleeves fend off the morning and evening chill." },
      { category: "jacket", name: "Light jacket / cardigan", reason: "Big temperature swings — bring a layer you can add or drop." },
      { category: "trousers", name: "Trousers", reason: "Keep your legs covered so you don't catch a chill." },
    ];
  }
  if (apparent >= 10) {
    return [
      { category: "sweater", name: "Knit sweater", reason: "Cool out — a sweater is warm and cozy." },
      { category: "jacket", name: "Jacket", reason: "An outer layer blocks the wind and keeps you warm." },
      { category: "trousers", name: "Thick trousers", reason: "Cover your lower body; mind your knees." },
    ];
  }
  if (apparent >= 5) {
    return [
      { category: "sweater", name: "Thick sweater", reason: "Cold weather — your base layer needs to be warm." },
      { category: "coat", name: "Coat", reason: "An outer layer for warmth and wind protection." },
      { category: "trousers", name: "Fleece-lined trousers", reason: "Keep your lower body and joints warm." },
      { category: "scarf", name: "Scarf", reason: "Cover your neck to cut heat loss." },
    ];
  }
  if (apparent >= 0) {
    return [
      { category: "down", name: "Down jacket", reason: "It's freezing — a down jacket traps heat best." },
      { category: "sweater", name: "Thick base sweater", reason: "Layer up — a warm inner layer matters." },
      { category: "trousers", name: "Heavy trousers", reason: "Keep your lower body warm." },
      { category: "scarf", name: "Scarf", reason: "Protect your neck from cold wind." },
      { category: "boots", name: "Warm boots", reason: "Cover your ankles — warm feet, warm body." },
    ];
  }
  return [
    { category: "down", name: "Extra-thick down jacket", reason: "Extreme cold — the thickest down for the job." },
    { category: "sweater", name: "Thermal base layer", reason: "A snug, warm base layer is a must." },
    { category: "hat", name: "Warm hat", reason: "You lose heat fast from your head — a hat helps." },
    { category: "scarf", name: "Thick scarf", reason: "Protect your neck and face from the wind." },
    { category: "trousers", name: "Fleece-lined trousers", reason: "Keep your lower body warm." },
    { category: "boots", name: "Fleece-lined snow boots", reason: "Warm and non-slip; protect your ankles." },
  ];
}

// Age matters: older adults and children feel the cold more and need more care
function ageAdjust(layers: Layer[], age: number, apparent: number): Layer[] {
  const result = [...layers];
  const has = (c: Category) => result.some((l) => l.category === c);
  if ((age >= 60 || age <= 12) && apparent < 18 && !has("scarf")) {
    result.push({
      category: "scarf",
      name: "Scarf",
      reason:
        age <= 12
          ? "Kids are more vulnerable — a warm neck cuts the risk of catching a cold."
          : "Older adults should take extra care to stay warm; cover the neck to avoid chills.",
    });
  }
  return result;
}

export function ruleRecommend(profile: Profile, weather: WeatherNow, city?: string): Recommendation {
  const apparent = Math.round(weather.apparentC);
  const wet = isWet(weather.weatherCode, weather.precipitationMm);
  const snow = isSnow(weather.weatherCode);
  const windy = weather.windKmh >= 25;
  const desc = describeWeather(weather.weatherCode, weather.isDay);
  const feels = feelsLikeText(weather.apparentC);

  let layers = baseOutfit(apparent, profile.gender);
  layers = ageAdjust(layers, profile.age, apparent);

  // Rain/snow: add an umbrella + waterproof reminder
  if (wet && !layers.some((l) => l.category === "umbrella")) {
    layers.push({
      category: "umbrella",
      name: snow ? "All-weather umbrella" : "Umbrella",
      reason: snow
        ? "Snow expected — bring an umbrella and watch for slippery ground."
        : "Rain expected — bring an umbrella so you don't get soaked and chilled.",
    });
  }
  // High wind: prioritize an outer layer
  if (windy && !layers.some((l) => ["jacket", "coat", "down", "hoodie"].includes(l.category))) {
    layers.unshift({ category: "jacket", name: "Windbreaker", reason: "Strong wind — an outer layer blocks it better." });
  }

  const items: ClothingItem[] = layers.map((l) => ({
    category: l.category,
    name: l.name,
    reason: l.reason,
  }));

  const tips: string[] = [];
  if (apparent >= 30) {
    tips.push("Stay hydrated and avoid heatstroke; skip long outdoor activity at midday.");
    if (weather.isDay) tips.push("Strong UV — remember sunscreen, a hat, or sunglasses.");
  }
  if (apparent < 5) tips.push("Very cold — keep hands, feet, and joints warm, and ease into big indoor-outdoor temperature gaps.");
  if (wet)
    tips.push(
      snow
        ? "Roads may be slippery or icy — wear non-slip shoes and walk carefully."
        : "Bring an umbrella, keep your shoes water-resistant, and dry off and change if you get wet.",
    );
  if (windy) tips.push("Strong wind — sensitive people should cover the nose, mouth, and neck.");
  if (Math.abs(weather.tempC - weather.apparentC) >= 3)
    tips.push(`Actual temp is ${Math.round(weather.tempC)}°C, but it feels like ${apparent}°C — dress for the feels-like.`);
  if (tips.length === 0) tips.push("The temperature is comfortable — dress normally; a light jacket for morning/evening is handy.");

  const where = city ? ` in ${city}` : "";
  const summary = `Currently ${desc.text.toLowerCase()}${where}, ${feels.toLowerCase()} (around ${apparent}°C). ${
    items[0] ? `Lead with a "${items[0].name}", then ` : ""
  }adjust by feel to stay both comfortable and healthy.`;

  return {
    summary,
    feelsLike: `${feels} · around ${apparent}°C`,
    items,
    tips,
    source: "rule",
  };
}

// Rule-based chat: the user asks "can I wear X?"; answer health-first
export function ruleChat(profile: Profile, weather: WeatherNow, messages: ChatMessage[]): string {
  const last = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const apparent = Math.round(weather.apparentC);
  const wet = isWet(weather.weatherCode, weather.precipitationMm);

  // Detect the type of clothing mentioned (matches English and Chinese keywords)
  const light = /(short.?sleeve|t-?shirt|shorts|sandal|dress|skirt|tank|singlet|thin|light|短袖|t恤|短裤|凉鞋|裙|背心|吊带|单薄|薄)/i.test(last);
  const heavy = /(down|coat|padded|thick|sweater|hoodie|jacket|boots?|puffer|羽绒|大衣|棉衣|厚|毛衣|卫衣|外套|靴)/i.test(last);
  const rainGear = /(umbrella|raincoat|waterproof|伞|雨衣|防水)/i.test(last);

  let verdict = "";
  if (rainGear) {
    verdict = wet
      ? "There's rain today, so bringing it is smart — it'll keep you from getting soaked and chilled."
      : "There's little rain today, so you don't have to, but keeping one handy is fine.";
  } else if (light) {
    if (apparent >= 25) verdict = "Sure — it feels warm today, so this keeps you cool and comfy.";
    else if (apparent >= 18)
      verdict = "Mostly fine, but it's cool in the morning and evening — bring a light jacket to layer on, and don't over-chill.";
    else
      verdict = `Not really recommended. It only feels about ${apparent}°C right now — dressing too light makes it easy to catch a cold, so keep your neck and belly covered.`;
  } else if (heavy) {
    if (apparent <= 12) verdict = "Great choice — it feels cold today, so bundling up helps you avoid catching a chill.";
    else if (apparent <= 20)
      verdict = "You can, but it may run warm — pick a thinner version or a jacket that's easy to take off, so you don't sweat then get chilled by the wind.";
    else verdict = `It feels about ${apparent}°C today, so this would be stuffy and sweaty — better to switch to something lighter.`;
  } else {
    if (apparent >= 25) verdict = `It feels about ${apparent}°C and warm today — keep it light and breathable, and stay hydrated and sun-safe.`;
    else if (apparent >= 15) verdict = `It feels about ${apparent}°C and quite comfortable — dress normally, with a light jacket for morning/evening.`;
    else verdict = `It feels about ${apparent}°C and on the cool side — stay warm, especially your neck, belly, and joints.`;
  }

  const care: string[] = [];
  if (profile.age >= 60) care.push("You're a bit older and more sensitive to temperature, so dressing warmer and easing into swings is safer.");
  if (profile.age <= 12) care.push("Kids have weaker resistance — better to bring an extra layer than to get cold.");
  if (wet) care.push("There's rain today — bring an umbrella, keep your shoes water-resistant, and change quickly if you get wet.");

  return [verdict, ...care].join(" ");
}
