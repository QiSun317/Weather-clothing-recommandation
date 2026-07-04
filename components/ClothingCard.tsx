"use client";

import { useState } from "react";
import type { ClothingItem } from "@/lib/types";
import { CATEGORY_LABEL, CATEGORY_EMOJI, clothingImage } from "@/lib/clothing";

export default function ClothingCard({ item }: { item: ClothingItem }) {
  const [imgOk, setImgOk] = useState(true);
  return (
    <div className="clothing-card">
      {imgOk ? (
        <img
          className="clothing-img"
          src={clothingImage(item.category)}
          alt={CATEGORY_LABEL[item.category]}
          onError={() => setImgOk(false)}
          loading="lazy"
        />
      ) : (
        // 图片万一加载失败的兜底：渐变 + emoji，永远不会出现裂图
        <div
          className="clothing-img"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 52,
            background: "linear-gradient(135deg,#e0e7ff,#fce7f3)",
          }}
        >
          {CATEGORY_EMOJI[item.category]}
        </div>
      )}
      <div className="clothing-body">
        <span className="clothing-cat">{CATEGORY_LABEL[item.category]}</span>
        <p className="clothing-name">{item.name}</p>
        <p className="clothing-reason">{item.reason}</p>
      </div>
    </div>
  );
}
