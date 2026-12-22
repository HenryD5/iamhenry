import {
  HOURS_IN_FORECAST,
  HOURS_ON_MAP,
  PRERENDER_FETCH_TIMEOUT_MS,
} from "../content/departments";
import {
  gridResponseSchema,
  pointForecastSchema,
} from "../schemas/open-meteo.schema";
import type {
  CloudGrid,
  DepartmentBounds,
  GridForecast,
  GridPoint,
  PointForecast,
} from "../types/rain.types";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

const POINT_QUERY = `current=precipitation&hourly=temperature_2m,apparent_temperature,weather_code,precipitation_probability,precipitation,is_day,wind_speed_10m,uv_index&forecast_hours=${HOURS_IN_FORECAST}&past_hours=0&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&past_days=7&forecast_days=7&timezone=auto&timeformat=unixtime`;

export async function fetchPointForecast(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<PointForecast> {
  const response = await fetch(
    `${FORECAST_URL}?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&${POINT_QUERY}`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(`Open-Meteo ${response.status}`, {
      cause: response.status,
    });
  }
  return pointForecastSchema.parse(await response.json());
}

type GridVariable = "precipitation_probability" | "cloud_cover";

/** Valores por hora de una variable para cada punto de la rejilla. */
async function fetchGridValues(
  points: readonly GridPoint[],
  variable: GridVariable,
): Promise<number[][]> {
  const latitudes = points.map((point) => point.lat.toFixed(2)).join(",");
  const longitudes = points.map((point) => point.lon.toFixed(2)).join(",");
  const response = await fetch(
    `${FORECAST_URL}?latitude=${latitudes}&longitude=${longitudes}&hourly=${variable}&forecast_hours=${HOURS_ON_MAP}&timeformat=unixtime`,
    {
      cache: "no-store",
      signal: AbortSignal.timeout(PRERENDER_FETCH_TIMEOUT_MS),
    },
  );
  if (!response.ok) {
    throw new Error(`Open-Meteo ${response.status}`, {
      cause: response.status,
    });
  }
  const cells = gridResponseSchema.parse(await response.json());
  if (cells.length !== points.length) {
    throw new Error("Open-Meteo devolvió una rejilla incompleta");
  }
  return cells.map((cell) => cell.hourly[variable] ?? []);
}

export async function fetchGridForecast(
  points: readonly GridPoint[],
): Promise<GridForecast> {
  return {
    points,
    probabilities: await fetchGridValues(points, "precipitation_probability"),
  };
}

export async function fetchCloudGrid(
  bounds: DepartmentBounds,
  points: readonly GridPoint[],
): Promise<CloudGrid> {
  return {
    bounds,
    points,
    covers: await fetchGridValues(points, "cloud_cover"),
  };
}
