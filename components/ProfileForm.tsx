"use client";

import { useState } from "react";
import type { Gender, Profile } from "@/lib/types";

const GENDERS: { value: Gender; label: string; emoji: string }[] = [
  { value: "female", label: "Female", emoji: "👩" },
  { value: "male", label: "Male", emoji: "👨" },
  { value: "other", label: "N/A", emoji: "🧑" },
];

export default function ProfileForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: Profile;
  onSubmit: (p: Profile) => void;
  onCancel?: () => void;
}) {
  const [gender, setGender] = useState<Gender>(initial?.gender ?? "female");
  const [age, setAge] = useState<string>(initial ? String(initial.age) : "");
  const [err, setErr] = useState("");

  function submit() {
    const n = Number(age);
    if (!age || Number.isNaN(n) || n <= 0 || n > 120) {
      setErr("Please enter a valid age (1-120)");
      return;
    }
    onSubmit({ gender, age: Math.round(n) });
  }

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h2>👋 Let&apos;s get to know you</h2>
        <p className="hint">
          Tell me a bit about yourself and I&apos;ll tailor healthier outfit tips to the weather. Your info stays only in your own browser.
        </p>

        <div className="field">
          <label>Gender</label>
          <div className="gender-group">
            {GENDERS.map((g) => (
              <div
                key={g.value}
                className={`gender-option ${gender === g.value ? "active" : ""}`}
                onClick={() => setGender(g.value)}
              >
                <div style={{ fontSize: 22, marginBottom: 2 }}>{g.emoji}</div>
                {g.label}
              </div>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Age</label>
          <input
            className="age-input"
            type="number"
            inputMode="numeric"
            placeholder="e.g. 24"
            value={age}
            min={1}
            max={120}
            onChange={(e) => {
              setAge(e.target.value);
              setErr("");
            }}
            onKeyDown={(e) => e.key === "Enter" && submit()}
          />
        </div>

        {err && (
          <p style={{ color: "#dc2626", fontSize: 13, margin: "0 0 14px" }}>{err}</p>
        )}

        <p className="disclaimer-note">
          By continuing you acknowledge these outfit and health tips are for general reference only and
          are not medical advice. Your info stays in your browser.
        </p>

        <div style={{ display: "flex", gap: 10 }}>
          {onCancel && (
            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onCancel}>
              Cancel
            </button>
          )}
          <button className="btn btn-primary" style={{ flex: 2 }} onClick={submit}>
            Start →
          </button>
        </div>
      </div>
    </div>
  );
}
