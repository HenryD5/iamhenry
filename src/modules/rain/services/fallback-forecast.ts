import { RAIN_MET_FORECAST_PATH } from "../routes";
import { pointForecastSchema } from "../schemas/open-meteo.schema";
import type { PointForecast } from "../types/rain.types";

/** Pronóstico de respaldo (MET Norway, vía nuestro servidor) ya adaptado. */
export async function fetchFallbackPointForecast(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<PointForecast> {
  const query = new URLSearchParams({
    lat: lat.toFixed(4),
    lon: lon.toFixed(4),
  });
  const response = await fetch(`${RAIN_MET_FORECAST_PATH}?${query}`, {
    signal,
  });
  if (!response.ok) throw new Error(`MET Norway ${response.status}`);
  return pointForecastSchema.parse(await response.json());
}
