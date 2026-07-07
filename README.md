# 🌤️ What to Wear Today · Weather Outfit Assistant

Based on **live weather** and **your profile**, an AI (Claude) recommends outfits that look good and keep you healthy. You can also ask "can I wear a T-shirt today?" and the assistant answers with your health as the priority.

## ✨ Features

1. **Live location + weather** — the browser geolocates you and [Open-Meteo](https://open-meteo.com) (free, no key) returns the current temperature, feels-like, humidity, wind, and precipitation. If location is blocked, you can type a city instead.
2. **First-run profile** — enter gender and age, stored in your own browser (localStorage) and remembered next time; editable anytime.
3. **AI outfit recommendations** — weather + profile go to Claude, which returns a structured recommendation: a one-line summary, several items (illustration + name + reason), and health tips. Recommendations balance **looks** and **health**.
4. **Health-first Q&A** — ask the assistant "is this okay to wear?" and it answers with your health first.

## 🛡️ Production hardening (built in)

- **Human verification** — [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/) protects the API from bots. The browser solves the widget → the server verifies the token → it sets a short-lived, HMAC-signed cookie that the API routes trust. Out of the box it uses Cloudflare's **test keys** (always passes, non-blocking) so the feature is visible with no setup; flip on real keys + `TURNSTILE_ENFORCE=true` to actually block bots.
- **Prompt-injection defense** — user chat input is length-capped, sanitized, and history-limited; obvious hijack/jailbreak attempts get a safe canned redirect **without** ever reaching the model (blocks the attempt and saves cost); the system prompts are hardened to ignore instructions embedded in user data. Structured inputs (age, weather) are range-validated.
- **Compliance disclaimer** — a persistent footer states that the advice is **not medical advice**, that AI content may be inaccurate, and how your data is handled; the onboarding form repeats the acknowledgment.
- **Graceful fallback** — if there's no Claude key or a call fails, the app uses a rule-based engine, so it never goes down.

## 🧱 Tech stack

- **Next.js 14 (App Router)** — full-stack
- **Frontend**: React + plain CSS, browser geolocation + Open-Meteo
- **Backend**: Next API Routes proxy the call to **Claude (`@anthropic-ai/sdk`)** — the API key lives server-side only and is never exposed to the browser
- **Clothing images**: a curated set of style-consistent illustrations in `public/clothing/*.svg`; the AI can only pick from a fixed category list, so an image always maps

## 🚀 Run it

```bash
# 1. Install dependencies (skip if already done)
npm install

# 2. (Optional) configure keys
cp .env.example .env.local
# open .env.local and fill in what you want (all optional)

# 3. Start
npm run dev
# open http://localhost:3000
```

### Configuration (all optional — see `.env.example`)

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Enables real Claude recommendations & chat. Without it, the rule-based fallback is used. |
| `CLOTHING_MODEL` | Override the model (default `claude-opus-4-8`). |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile public site key. Defaults to a test key; set `off` to hide the widget. |
| `TURNSTILE_SECRET_KEY` | Turnstile server secret key. Defaults to a test key. |
| `TURNSTILE_ENFORCE` | Set `true` in production to actually block requests that fail the human check. |
| `SESSION_SECRET` | Signs the verification cookie. **Required in production** (same value across instances). |

### Going to production — the short checklist

1. Set a real `ANTHROPIC_API_KEY` and a **spend limit** in the Anthropic console.
2. Create real Turnstile keys, set `TURNSTILE_ENFORCE=true`, and set a strong `SESSION_SECRET`.
3. Add rate limiting and result caching (not included yet) to control cost and abuse.
4. Note that **Open-Meteo's free tier is non-commercial** — use their commercial plan or another provider for a real launch.
5. Add a privacy policy / terms page and confirm age-collection compliance (e.g. minors) for your audience.

## 📁 Project structure

```
app/
  layout.tsx            global layout
  page.tsx              main page (flow: verify → locate → weather → recommend → chat)
  globals.css           styles
  api/
    verify/route.ts     POST — verify the Turnstile token, set the session cookie
    recommend/route.ts  POST — outfit recommendation (human check + validation, Claude or fallback)
    chat/route.ts       POST — health Q&A (human check + injection guard, Claude or fallback)
components/
  ProfileForm.tsx       first-run profile form
  WeatherCard.tsx       weather card
  Recommendation.tsx    recommendation section
  ClothingCard.tsx      one clothing item (image + name + reason)
  ChatBox.tsx           Q&A box
  TurnstileGate.tsx     human-verification widget
  Disclaimer.tsx        compliance / disclaimer footer
lib/
  clothing.ts           clothing category enum + image mapping
  weather.ts            WMO codes, feels-like text, etc.
  clientWeather.ts      browser-side Open-Meteo requests
  claude.ts             Claude calls (recommend + chat), hardened prompts
  fallback.ts           rule-based recommendation / chat (no key)
  guard.ts              input validation + prompt-injection defense
  turnstile.ts          Turnstile verification + signed cookie
  types.ts              shared types
public/clothing/*.svg   16 clothing illustrations
scripts/gen-clothing.mjs regenerate the illustrations
```

## 🖼️ Swap in real photos?

Replace `public/clothing/<category>.svg` with a same-named image (`.svg`/`.png`/`.jpg`) — adjust the extension in `lib/clothing.ts` if needed. No logic changes required.

## 🔒 Privacy

- Your profile (gender, age) is stored only in your browser's localStorage; it is not saved on any server.
- Your location is used only to query Open-Meteo for the weather; it is not recorded.
