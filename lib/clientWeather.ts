// Browser-side weather: everything goes through Open-Meteo (free, no key, CORS-friendly).

import type { WeatherNow } from "./weather";

export async function fetchWeatherByCoords(lat: number, lon: number): Promise<WeatherNow> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m` +
    `&timezone=auto`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("Weather service is temporarily unavailable");
  const j = await r.json();
  const c = j.current;
  if (!c) throw new Error("No weather data received");
  return {
    tempC: c.temperature_2m,
    apparentC: c.apparent_temperature,
    humidity: c.relative_humidity_2m,
    windKmh: c.wind_speed_10m,
    precipitationMm: c.precipitation ?? 0,
    weatherCode: c.weather_code,
    isDay: !!c.is_day,
  };
}

// Coordinates -> place name (BigDataCloud free reverse lookup; failure is non-fatal)
export async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const r = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
    );
    const j = await r.json();
    return j.city || j.locality || j.principalSubdivision || j.countryName || "Your location";
  } catch {
    return "Your location";
  }
}

// City name -> coordinates (fallback for manual city entry)
export async function geocodeCity(
  name: string,
): Promise<{ lat: number; lon: number; city: string } | null> {
  const r = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`,
  );
  const j = await r.json();
  const g = j.results?.[0];
  if (!g) return null;
  return { lat: g.latitude, lon: g.longitude, city: g.name };
}

// Request the browser's location
export function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Geolocation is not supported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 5 * 60 * 1000,
    });
  });
}
