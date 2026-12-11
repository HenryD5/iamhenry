import "server-only";

import { cacheLife } from "next/cache";
import {
  FAILED_FETCH_CACHE,
  HOURS_IN_FORECAST,
  MET_FALLBACK_UTC_OFFSET_SECONDS,
  TODAY_DAILY_INDEX,
} from "../content/departments";
import { metNorwayResponseSchema } from "../schemas/met-norway.schema";
import type { PointForecast } from "../types/rain.types";
import { toPointForecastFromMet } from "../utils/met-norway";
import { siteConfig } from "@/shared/config/site";

const MET_FORECAST_URL =
  "https://api.met.no/weatherapi/locationforecast/2.0/complete";
const MET_FORECAST_DAYS = 7;

// MET Norway exige identificar la aplicación en el User-Agent; por eso se
// consulta desde el servidor y no desde el navegador.
async function getCachedMetForecast(
  lat: number,
  lon: number,
): Promise<PointForecast | null> {
  "use cache";
  try {
    const response = await fetch(
      `${MET_FORECAST_URL}?lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}`,
      { headers: { "User-Agent": `Nimbo/1.0 ${siteConfig.url.origin}` } },
    );
    if (!response.ok) throw new Error(`MET Norway ${response.status}`);
    const forecast = toPointForecastFromMet(
      metNorwayResponseSchema.parse(await response.json()),
      {
        hours: HOURS_IN_FORECAST,
        pastDays: TODAY_DAILY_INDEX,
        forecastDays: MET_FORECAST_DAYS,
        utcOffsetSeconds: MET_FALLBACK_UTC_OFFSET_SECONDS,
      },
    );
    cacheLife({ stale: 300, revalidate: 1800, expire: 7200 });
    return forecast;
  } catch (error) {
    console.error("[rain] No se pudo leer el pronóstico de MET Norway", error);
    cacheLife(FAILED_FETCH_CACHE);
    return null;
  }
}

/** Coordenadas redondeadas a 0,01° (~1 km) para compartir la caché. */
export function getMetForecast(
  lat: number,
  lon: number,
): Promise<PointForecast | null> {
  return getCachedMetForecast(
    Math.round(lat * 100) / 100,
    Math.round(lon * 100) / 100,
  );
}
