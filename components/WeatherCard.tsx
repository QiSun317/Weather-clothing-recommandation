"use client";

import type { WeatherNow } from "@/lib/weather";
import { describeWeather } from "@/lib/weather";

export default function WeatherCard({ weather, city }: { weather: WeatherNow; city: string }) {
  const d = describeWeather(weather.weatherCode, weather.isDay);
  return (
    <div className="card weather-card">
      <div className="weather-emoji">{d.emoji}</div>
      <div className="weather-main">
        <div className="location-line">
          <span>📍</span>
          <span>{city}</span>
        </div>
        <div className="weather-temp">
          {Math.round(weather.tempC)}°
          <small>Feels {Math.round(weather.apparentC)}°</small>
        </div>
        <div className="weather-desc">{d.text}</div>
        <div className="weather-metrics">
          <span className="metric">
            💧 Humidity <b>{Math.round(weather.humidity)}%</b>
          </span>
          <span className="metric">
            🌬️ Wind <b>{Math.round(weather.windKmh)} km/h</b>
          </span>
          <span className="metric">
            🌧️ Precip <b>{weather.precipitationMm} mm</b>
          </span>
        </div>
      </div>
    </div>
  );
}
