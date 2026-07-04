// Weather types and helpers. Weather data comes from Open-Meteo (free, no key).

export interface WeatherNow {
  tempC: number; // actual temperature °C
  apparentC: number; // feels-like temperature °C (what outfits should be based on)
  humidity: number; // relative humidity %
  windKmh: number; // wind speed km/h
  precipitationMm: number; // current precipitation mm
  weatherCode: number; // WMO weather code
  isDay: boolean; // daytime or not
}

export interface LocatedWeather extends WeatherNow {
  city: string; // place name
}

// WMO weather code -> English description + emoji
// https://open-meteo.com/en/docs
export function describeWeather(code: number, isDay = true): { text: string; emoji: string } {
  const sun = isDay ? "☀️" : "🌙";
  const map: Record<number, { text: string; emoji: string }> = {
    0: { text: "Clear", emoji: sun },
    1: { text: "Mostly Clear", emoji: isDay ? "🌤️" : "🌙" },
    2: { text: "Partly Cloudy", emoji: "⛅" },
    3: { text: "Overcast", emoji: "☁️" },
    45: { text: "Fog", emoji: "🌫️" },
    48: { text: "Rime Fog", emoji: "🌫️" },
    51: { text: "Light Drizzle", emoji: "🌦️" },
    53: { text: "Drizzle", emoji: "🌦️" },
    55: { text: "Heavy Drizzle", emoji: "🌧️" },
    56: { text: "Freezing Drizzle", emoji: "🌨️" },
    57: { text: "Freezing Drizzle", emoji: "🌨️" },
    61: { text: "Light Rain", emoji: "🌧️" },
    63: { text: "Rain", emoji: "🌧️" },
    65: { text: "Heavy Rain", emoji: "🌧️" },
    66: { text: "Freezing Rain", emoji: "🌨️" },
    67: { text: "Heavy Freezing Rain", emoji: "🌨️" },
    71: { text: "Light Snow", emoji: "🌨️" },
    73: { text: "Snow", emoji: "❄️" },
    75: { text: "Heavy Snow", emoji: "❄️" },
    77: { text: "Snow Grains", emoji: "🌨️" },
    80: { text: "Showers", emoji: "🌦️" },
    81: { text: "Heavy Showers", emoji: "🌧️" },
    82: { text: "Violent Showers", emoji: "⛈️" },
    85: { text: "Snow Showers", emoji: "🌨️" },
    86: { text: "Heavy Snow Showers", emoji: "❄️" },
    95: { text: "Thunderstorm", emoji: "⛈️" },
    96: { text: "Thunderstorm with Hail", emoji: "⛈️" },
    99: { text: "Severe Thunderstorm", emoji: "⛈️" },
  };
  return map[code] ?? { text: "Unknown", emoji: "🌡️" };
}

// Is it raining/snowing (used to remind about an umbrella / waterproofing)
export function isWet(code: number, precipitationMm: number): boolean {
  if (precipitationMm > 0) return true;
  const wetCodes = [
    51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99,
  ];
  return wetCodes.includes(code);
}

export function isSnow(code: number): boolean {
  return [71, 73, 75, 77, 85, 86].includes(code);
}

// A one-word description of the feels-like temperature
export function feelsLikeText(apparentC: number): string {
  if (apparentC >= 32) return "Sweltering";
  if (apparentC >= 27) return "Hot";
  if (apparentC >= 22) return "Warm";
  if (apparentC >= 17) return "Comfortable";
  if (apparentC >= 12) return "Cool";
  if (apparentC >= 6) return "Chilly";
  if (apparentC >= 0) return "Cold";
  return "Freezing";
}
