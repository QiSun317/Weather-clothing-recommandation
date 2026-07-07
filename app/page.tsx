"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Profile, Recommendation as Rec } from "@/lib/types";
import type { WeatherNow } from "@/lib/weather";
import {
  fetchWeatherByCoords,
  reverseGeocode,
  geocodeCity,
  getPosition,
} from "@/lib/clientWeather";
import ProfileForm from "@/components/ProfileForm";
import WeatherCard from "@/components/WeatherCard";
import Recommendation from "@/components/Recommendation";
import ChatBox from "@/components/ChatBox";
import TurnstileGate from "@/components/TurnstileGate";
import Disclaimer from "@/components/Disclaimer";

const PROFILE_KEY = "wcr_profile";
const GENDER_LABEL: Record<Profile["gender"], string> = {
  male: "Male",
  female: "Female",
  other: "N/A",
};

export default function Home() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(false);

  const [weather, setWeather] = useState<WeatherNow | null>(null);
  const [city, setCity] = useState("");
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState("");
  const [manualCity, setManualCity] = useState("");

  const [rec, setRec] = useState<Rec | null>(null);
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState("");

  // Human verification (Turnstile). Stays false until the gate signals ready.
  const [humanReady, setHumanReady] = useState(false);
  const handleHumanReady = useCallback(() => setHumanReady(true), []);

  // Avoid re-requesting a recommendation for the same weather + profile
  const recKey = useRef("");

  // 1) Load the saved profile; if none, pop up the form
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PROFILE_KEY);
      if (saved) {
        setProfile(JSON.parse(saved));
      } else {
        setShowForm(true);
      }
    } catch {
      setShowForm(true);
    }
  }, []);

  // 2) Locate and fetch the weather
  const locate = useCallback(async () => {
    setWeatherLoading(true);
    setWeatherError("");
    try {
      const pos = await getPosition();
      const { latitude, longitude } = pos.coords;
      const [w, name] = await Promise.all([
        fetchWeatherByCoords(latitude, longitude),
        reverseGeocode(latitude, longitude),
      ]);
      setWeather(w);
      setCity(name);
    } catch {
      setWeatherError("Couldn't get your location. Allow location access, or enter a city below.");
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  // Manual city entry
  async function searchCity() {
    const name = manualCity.trim();
    if (!name) return;
    setWeatherLoading(true);
    setWeatherError("");
    try {
      const g = await geocodeCity(name);
      if (!g) {
        setWeatherError(`Couldn't find "${name}" — try another city?`);
        return;
      }
      const w = await fetchWeatherByCoords(g.lat, g.lon);
      setWeather(w);
      setCity(g.city);
      setManualCity("");
    } catch {
      setWeatherError("Lookup failed, please try again later.");
    } finally {
      setWeatherLoading(false);
    }
  }

  // 3) Weather + profile + human check ready -> request the recommendation
  const fetchRec = useCallback(
    async (p: Profile, w: WeatherNow, c: string) => {
      const key = `${p.gender}-${p.age}-${c}-${Math.round(w.apparentC)}-${w.weatherCode}`;
      if (recKey.current === key) return; // don't re-request identical conditions
      recKey.current = key;
      setRecLoading(true);
      setRecError("");
      try {
        const r = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profile: p, weather: w, city: c }),
        });
        if (r.status === 403) {
          // Verification expired / required — re-run the human check
          setHumanReady(false);
          recKey.current = "";
          setRecError("Please complete the quick human check to continue.");
          return;
        }
        if (!r.ok) throw new Error();
        const data: Rec = await r.json();
        setRec(data);
      } catch {
        setRecError("Couldn't generate a recommendation, please try again.");
        recKey.current = "";
      } finally {
        setRecLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (profile && weather && humanReady) fetchRec(profile, weather, city);
  }, [profile, weather, city, humanReady, fetchRec]);

  function saveProfile(p: Profile) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
    setProfile(p);
    setShowForm(false);
    setEditing(false);
    recKey.current = ""; // profile changed, recommend again
  }

  const ready = profile && weather;

  return (
    <main className="page">
      <div className="masthead">
        <div>
          <h1>🌤️ What to Wear Today</h1>
          <div className="tag">Live weather + your profile → AI outfits that look good and keep you healthy</div>
        </div>
        {profile && (
          <div
            className="profile-chip"
            onClick={() => {
              setEditing(true);
              setShowForm(true);
            }}
            title="Click to edit"
          >
            <span>👤</span>
            <span>
              {GENDER_LABEL[profile.gender]} · {profile.age} yrs
            </span>
            <span style={{ opacity: 0.5 }}>✎</span>
          </div>
        )}
      </div>

      <div className="stack">
        {/* Human verification (hidden once ready) */}
        {!humanReady && <TurnstileGate onReady={handleHumanReady} />}

        {/* Weather */}
        {weatherLoading && !weather && (
          <div className="card">
            <div className="notice">
              <div className="spinner" />
              Getting the weather for your location…
            </div>
          </div>
        )}

        {weatherError && !weather && (
          <div className="card">
            <div className="error-box">{weatherError}</div>
            <div className="city-form">
              <input
                placeholder="Enter a city, e.g. Shanghai, Auckland"
                value={manualCity}
                onChange={(e) => setManualCity(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && searchCity()}
              />
              <button className="btn btn-primary" onClick={searchCity} disabled={weatherLoading}>
                {weatherLoading ? "Checking…" : "Check weather"}
              </button>
            </div>
          </div>
        )}

        {weather && <WeatherCard weather={weather} city={city} />}

        {/* Prompt when profile isn't filled in yet */}
        {weather && !profile && !showForm && (
          <div className="card">
            <div className="notice">
              <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                Fill in your info to get recommendations →
              </button>
            </div>
          </div>
        )}

        {/* Recommendation */}
        {ready && recLoading && (
          <div className="card">
            <div className="notice">
              <div className="spinner" />
              Putting together today&apos;s outfit…
            </div>
          </div>
        )}
        {ready && recError && !recLoading && (
          <div className="card">
            <div className="error-box">{recError}</div>
            <button
              className="btn btn-ghost"
              style={{ marginTop: 12 }}
              onClick={() => weather && profile && humanReady && fetchRec(profile, weather, city)}
            >
              Retry
            </button>
          </div>
        )}
        {ready && rec && !recLoading && <Recommendation rec={rec} />}

        {/* Q&A */}
        {ready && humanReady && <ChatBox profile={profile!} weather={weather!} city={city} />}
      </div>

      <Disclaimer />

      {showForm && (
        <ProfileForm
          initial={editing ? profile ?? undefined : undefined}
          onSubmit={saveProfile}
          onCancel={editing ? () => {
            setShowForm(false);
            setEditing(false);
          } : undefined}
        />
      )}
    </main>
  );
}
