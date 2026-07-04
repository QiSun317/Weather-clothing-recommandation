"use client";

import { useRef, useState, useEffect } from "react";
import type { Profile, ChatMessage } from "@/lib/types";
import type { WeatherNow } from "@/lib/weather";

const SUGGESTIONS = [
  "Can I wear a T-shirt today?",
  "Do I need an umbrella?",
  "Is it okay to wear a dress now?",
  "Will a down jacket be too warm?",
];

export default function ChatBox({
  profile,
  weather,
  city,
}: {
  profile: Profile;
  weather: WeatherNow;
  city: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || loading) return;
    const next: ChatMessage[] = [...messages, { role: "user", content: q }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, weather, city, messages: next }),
      });
      const data = await r.json();
      const reply = data.reply || "Sorry, I couldn't come up with advice.";
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Something went wrong with the network — ask me again in a moment." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <div className="section-title">💬 Ask the stylist</div>
      <p className="section-sub">Not sure whether to wear something? Ask me — I&apos;ll put your health first.</p>

      {messages.length === 0 && (
        <div className="suggestions">
          {SUGGESTIONS.map((s) => (
            <span key={s} className="suggestion" onClick={() => send(s)}>
              {s}
            </span>
          ))}
        </div>
      )}

      {messages.length > 0 && (
        <div className="chat-log" ref={logRef}>
          {messages.map((m, i) => (
            <div key={i} className={`bubble ${m.role}`}>
              {m.content}
            </div>
          ))}
          {loading && <div className="bubble assistant thinking">Thinking…</div>}
        </div>
      )}

      <div className="chat-input">
        <input
          value={input}
          placeholder="e.g. Can I wear a T-shirt today?"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
          disabled={loading}
        />
        <button
          className="btn btn-primary"
          onClick={() => send(input)}
          disabled={loading || !input.trim()}
        >
          Send
        </button>
      </div>
    </div>
  );
}
