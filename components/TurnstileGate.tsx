"use client";

import { useEffect, useRef } from "react";

// Falls back to Cloudflare's public TEST site key (widget always passes) so the
// human check is visible out of the box. Set NEXT_PUBLIC_TURNSTILE_SITE_KEY to a
// real key for production. Set it to "off" to hide the widget entirely.
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "1x00000000000000000000AA";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
    };
  }
}

export default function TurnstileGate({ onReady }: { onReady: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);
  const widgetRef = useRef<string | null>(null);

  useEffect(() => {
    const finish = () => {
      if (!doneRef.current) {
        doneRef.current = true;
        onReady();
      }
    };

    // No widget configured -> proceed immediately.
    if (!SITE_KEY || SITE_KEY === "off") {
      finish();
      return;
    }

    let cancelled = false;
    // Safety net: never brick the app if the widget can't load (blocked network,
    // ad blocker, offline). The server-side gate is the real protection.
    const timer = setTimeout(finish, 8000);

    async function verify(token: string) {
      try {
        await fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
      } catch {
        /* proceed regardless; server enforces if configured */
      }
      finish();
    }

    function render() {
      if (cancelled || !ref.current || !window.turnstile || widgetRef.current) return;
      widgetRef.current = window.turnstile.render(ref.current, {
        sitekey: SITE_KEY,
        theme: "light",
        callback: (token: string) => verify(token),
        "error-callback": () => finish(),
        "expired-callback": () => widgetRef.current && window.turnstile?.reset(widgetRef.current),
      });
    }

    if (window.turnstile) {
      render();
    } else if (!document.getElementById("cf-turnstile-script")) {
      const s = document.createElement("script");
      s.id = "cf-turnstile-script";
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true;
      s.defer = true;
      s.onload = render;
      s.onerror = finish;
      document.head.appendChild(s);
    } else {
      // script tag exists but library not ready yet — poll briefly
      const iv = setInterval(() => {
        if (window.turnstile) {
          clearInterval(iv);
          render();
        }
      }, 200);
      setTimeout(() => clearInterval(iv), 8000);
    }

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [onReady]);

  if (!SITE_KEY || SITE_KEY === "off") return null;

  return (
    <div className="card verify-card">
      <div className="section-title">🛡️ Quick human check</div>
      <p className="section-sub">A quick check keeps the assistant safe from bots.</p>
      <div ref={ref} className="turnstile-holder" />
    </div>
  );
}
