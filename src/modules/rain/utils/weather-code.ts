import type { SkyKey, WeatherIconName } from "../types/rain.types";

export interface Sky {
  icon: WeatherIconName;
  key: SkyKey;
}

export function getSky(code: number, isDay = true): Sky {
  if (code === 0) return { icon: isDay ? "Sun" : "Moon", key: "clear" };
  if (code <= 2) {
    return { icon: isDay ? "CloudSun" : "Cloud", key: "partlyCloudy" };
  }
  if (code === 3) return { icon: "Cloud", key: "cloudy" };
  if (code <= 48) return { icon: "CloudFog", key: "fog" };
  if (code <= 57) return { icon: "CloudDrizzle", key: "drizzle" };
  if (code <= 67 || (code >= 80 && code <= 82)) {
    return { icon: "CloudRain", key: "rain" };
  }
  if (code <= 77 || code === 85 || code === 86) {
    return { icon: "CloudSnow", key: "hail" };
  }
  return { icon: "CloudLightning", key: "storm" };
}

export type WindWord = "soft" | "moderate" | "strong" | "veryStrong";
export type UvWord = "low" | "moderate" | "high" | "veryHigh";

export function getWindWord(kmh: number): WindWord {
  if (kmh < 12) return "soft";
  if (kmh < 30) return "moderate";
  if (kmh < 50) return "strong";
  return "veryStrong";
}

export function getUvWord(index: number): UvWord {
  if (index < 3) return "low";
  if (index < 6) return "moderate";
  if (index < 8) return "high";
  return "veryHigh";
}
