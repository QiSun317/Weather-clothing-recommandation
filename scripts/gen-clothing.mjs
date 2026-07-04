// 生成 public/clothing/*.svg —— 一套风格统一的衣物插画（白色剪影 + 渐变底）。
// 想换成真实照片？把 public/clothing/<category>.svg 换成同名图片即可，代码无需改动。
//   运行： node scripts/gen-clothing.mjs

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "clothing");
mkdirSync(outDir, { recursive: true });

const svg = (grad, inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">` +
  `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
  `<stop offset="0" stop-color="${grad[0]}"/><stop offset="1" stop-color="${grad[1]}"/>` +
  `</linearGradient></defs>` +
  `<rect width="200" height="200" fill="url(#g)"/>` +
  `<g fill="#ffffff" fill-opacity="0.97">${inner}</g></svg>\n`;

const items = {
  tshirt: {
    grad: ["#fbbf24", "#f97316"],
    inner: `<path d="M66,58 L80,48 Q100,60 120,48 L134,58 L152,76 L136,94 L127,85 L127,150 Q100,157 73,150 L73,85 L64,94 L48,76 Z"/>`,
  },
  shirt: {
    grad: ["#38bdf8", "#0284c7"],
    inner:
      `<path d="M66,58 L80,48 Q100,60 120,48 L134,58 L152,76 L136,94 L127,85 L127,150 Q100,157 73,150 L73,85 L64,94 L48,76 Z"/>` +
      `<path d="M90,50 L100,64 L110,50 L104,46 L100,52 L96,46 Z" fill="#0369a1" fill-opacity="0.4"/>` +
      `<rect x="97" y="60" width="6" height="86" fill="#0369a1" fill-opacity="0.2"/>` +
      `<circle cx="100" cy="82" r="3" fill="#0369a1" fill-opacity="0.45"/>` +
      `<circle cx="100" cy="102" r="3" fill="#0369a1" fill-opacity="0.45"/>` +
      `<circle cx="100" cy="122" r="3" fill="#0369a1" fill-opacity="0.45"/>`,
  },
  sweater: {
    grad: ["#f59e0b", "#d97706"],
    inner:
      `<path d="M74,60 L52,72 L52,150 L74,150 Z"/>` +
      `<path d="M126,60 L148,72 L148,150 L126,150 Z"/>` +
      `<path d="M74,58 Q100,70 126,58 L126,152 L74,152 Z"/>` +
      `<rect x="52" y="142" width="22" height="8" fill="#b45309" fill-opacity="0.3"/>` +
      `<rect x="126" y="142" width="22" height="8" fill="#b45309" fill-opacity="0.3"/>`,
  },
  hoodie: {
    grad: ["#2dd4bf", "#0d9488"],
    inner:
      `<path d="M74,64 L54,74 L54,150 L74,150 Z"/>` +
      `<path d="M126,64 L146,74 L146,150 L126,150 Z"/>` +
      `<path d="M74,64 Q100,74 126,64 L126,152 L74,152 Z"/>` +
      `<path d="M78,64 Q100,44 122,64 Q100,74 78,64 Z"/>` +
      `<rect x="82" y="110" width="36" height="26" rx="8" fill="#0f766e" fill-opacity="0.28"/>` +
      `<path d="M94,66 L92,92" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M106,66 L108,92" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>`,
  },
  jacket: {
    grad: ["#34d399", "#059669"],
    inner:
      `<path d="M74,60 L52,72 L52,148 L74,148 Z"/>` +
      `<path d="M126,60 L148,72 L148,148 L126,148 Z"/>` +
      `<path d="M74,58 Q100,70 126,58 L126,152 L74,152 Z"/>` +
      `<rect x="97" y="64" width="6" height="88" fill="#065f46" fill-opacity="0.45"/>` +
      `<path d="M88,58 L100,74 L112,58 Z" fill="#065f46" fill-opacity="0.3"/>`,
  },
  coat: {
    grad: ["#a78bfa", "#7c3aed"],
    inner:
      `<path d="M72,60 L50,74 L50,168 L72,168 Z"/>` +
      `<path d="M128,60 L150,74 L150,168 L128,168 Z"/>` +
      `<path d="M72,58 Q100,70 128,58 L128,178 L72,178 Z"/>` +
      `<path d="M86,58 L100,80 L114,58 Z" fill="#5b21b6" fill-opacity="0.3"/>` +
      `<circle cx="100" cy="104" r="4" fill="#5b21b6" fill-opacity="0.5"/>` +
      `<circle cx="100" cy="126" r="4" fill="#5b21b6" fill-opacity="0.5"/>` +
      `<circle cx="100" cy="148" r="4" fill="#5b21b6" fill-opacity="0.5"/>`,
  },
  down: {
    grad: ["#60a5fa", "#2563eb"],
    inner:
      `<path d="M70,66 L52,76 Q46,110 52,146 L72,150 Z"/>` +
      `<path d="M130,66 L148,76 Q154,110 148,146 L128,150 Z"/>` +
      `<path d="M72,60 Q100,72 128,60 Q134,110 128,152 Q100,164 72,152 Q66,110 72,60 Z"/>` +
      `<line x1="74" y1="90" x2="126" y2="90" stroke="#1d4ed8" stroke-opacity="0.32" stroke-width="4"/>` +
      `<line x1="72" y1="112" x2="128" y2="112" stroke="#1d4ed8" stroke-opacity="0.32" stroke-width="4"/>` +
      `<line x1="74" y1="134" x2="126" y2="134" stroke="#1d4ed8" stroke-opacity="0.32" stroke-width="4"/>`,
  },
  dress: {
    grad: ["#f472b6", "#db2777"],
    inner: `<path d="M80,52 L92,46 Q100,54 108,46 L120,52 L134,70 L122,84 L114,80 L108,104 L146,172 L54,172 L92,104 L86,80 L78,84 L66,70 Z"/>`,
  },
  skirt: {
    grad: ["#c084fc", "#9333ea"],
    inner:
      `<rect x="74" y="70" width="52" height="12" rx="4"/>` +
      `<path d="M74,82 L126,82 L152,166 L48,166 Z"/>` +
      `<line x1="88" y1="84" x2="80" y2="162" stroke="#7e22ce" stroke-opacity="0.3" stroke-width="4"/>` +
      `<line x1="100" y1="84" x2="100" y2="162" stroke="#7e22ce" stroke-opacity="0.3" stroke-width="4"/>` +
      `<line x1="112" y1="84" x2="120" y2="162" stroke="#7e22ce" stroke-opacity="0.3" stroke-width="4"/>`,
  },
  shorts: {
    grad: ["#22d3ee", "#0891b2"],
    inner:
      `<rect x="70" y="72" width="60" height="14" rx="5"/>` +
      `<path d="M70,86 L130,86 L130,138 L104,138 L100,104 L96,138 L70,138 Z"/>`,
  },
  trousers: {
    grad: ["#94a3b8", "#475569"],
    inner:
      `<rect x="74" y="60" width="52" height="14" rx="4"/>` +
      `<path d="M74,74 L126,74 L126,172 L106,172 L100,100 L94,172 L74,172 Z"/>`,
  },
  shoes: {
    grad: ["#a3a3a3", "#525252"],
    inner:
      `<path d="M46,128 Q58,108 92,112 L116,112 Q142,114 152,130 L152,142 Q152,150 142,150 L54,150 Q46,150 46,142 Z"/>` +
      `<line x1="48" y1="143" x2="150" y2="143" stroke="#334155" stroke-opacity="0.3" stroke-width="4"/>` +
      `<line x1="72" y1="120" x2="82" y2="128" stroke="#334155" stroke-opacity="0.3" stroke-width="4" stroke-linecap="round"/>` +
      `<line x1="84" y1="118" x2="94" y2="126" stroke="#334155" stroke-opacity="0.3" stroke-width="4" stroke-linecap="round"/>` +
      `<line x1="96" y1="117" x2="106" y2="125" stroke="#334155" stroke-opacity="0.3" stroke-width="4" stroke-linecap="round"/>`,
  },
  boots: {
    grad: ["#d19a66", "#92400e"],
    inner:
      `<path d="M80,58 L110,58 Q116,58 116,66 L116,128 L140,128 Q152,128 152,142 L152,148 Q152,152 148,152 L74,152 Q66,152 66,144 L66,72 Q66,58 80,58 Z"/>` +
      `<line x1="68" y1="138" x2="116" y2="138" stroke="#78350f" stroke-opacity="0.35" stroke-width="4"/>`,
  },
  scarf: {
    grad: ["#fb7185", "#e11d48"],
    inner:
      `<path d="M56,68 Q100,88 144,68 L144,84 Q100,104 56,84 Z"/>` +
      `<path d="M90,98 L110,98 L114,150 L86,150 Z"/>`,
  },
  hat: {
    grad: ["#4ade80", "#16a34a"],
    inner:
      `<path d="M64,112 Q64,62 100,62 Q136,62 136,112 Z"/>` +
      `<rect x="58" y="110" width="84" height="18" rx="9"/>` +
      `<circle cx="100" cy="56" r="9"/>`,
  },
  umbrella: {
    grad: ["#818cf8", "#4338ca"],
    inner:
      `<path d="M38,104 Q40,54 100,54 Q160,54 162,104 Q142,92 130,104 Q118,90 106,104 Q100,90 94,104 Q82,90 70,104 Q58,92 38,104 Z"/>` +
      `<rect x="97" y="104" width="6" height="56" rx="3"/>` +
      `<path d="M103,160 Q118,160 118,146" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>`,
  },
};

for (const [name, def] of Object.entries(items)) {
  writeFileSync(join(outDir, `${name}.svg`), svg(def.grad, def.inner));
}

console.log(`已生成 ${Object.keys(items).length} 张衣物插画 -> public/clothing/`);
