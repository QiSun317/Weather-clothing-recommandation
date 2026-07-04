"use client";

import type { Recommendation as Rec } from "@/lib/types";
import ClothingCard from "./ClothingCard";

export default function Recommendation({ rec }: { rec: Rec }) {
  return (
    <div className="card">
      <div className="section-title">
        🧥 Today&apos;s Outfit
        {rec.source === "ai" ? (
          <span className="source-badge source-ai">✨ By Claude</span>
        ) : (
          <span className="source-badge source-rule">📐 Rule-based</span>
        )}
      </div>
      <p className="section-sub">{rec.feelsLike}</p>

      {rec.summary && <div className="summary-box">{rec.summary}</div>}

      <div className="grid">
        {rec.items.map((item, i) => (
          <ClothingCard key={i} item={item} />
        ))}
      </div>

      {rec.tips.length > 0 && (
        <div className="tips">
          {rec.tips.map((t, i) => (
            <div className="tip" key={i}>
              <span className="dot">✓</span>
              <span>{t}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
