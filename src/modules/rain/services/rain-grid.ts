import "server-only";

import { cacheLife } from "next/cache";
import {
  ENABLED_DEPARTMENTS,
  FAILED_FETCH_CACHE,
  GRID_STEP_DEGREES,
} from "../content/departments";
import type { DepartmentBounds, GridForecast } from "../types/rain.types";
import { logFetchFailure } from "../utils/fetch-failure";
import { buildGridPoints } from "../utils/grid";
import { withDevGridCache } from "./dev-grid-cache";
import { fetchGridForecast } from "./open-meteo";

// Open-Meteo gratis admite 10 000 consultas al día y cuenta cada punto de la
// rejilla como una: ~130 puntos cada 30 min son ~6 300 al día.
async function getCachedRainGrid(
  bounds: DepartmentBounds,
): Promise<GridForecast | null> {
  "use cache";
  // Un error lanzado dentro de "use cache" rompe el prerender del build: el
  // fallo se devuelve como null y se guarda solo un minuto para reintentar.
  try {
    const grid = await withDevGridCache(
      `rain-grid:${JSON.stringify(bounds)}`,
      () => fetchGridForecast(buildGridPoints(bounds, GRID_STEP_DEGREES)),
    );
    cacheLife({ stale: 300, revalidate: 1800, expire: 7200 });
    return grid;
  } catch (error) {
    logFetchFailure("[rain] No se pudo leer la rejilla de lluvia", error);
    cacheLife(FAILED_FETCH_CACHE);
    return null;
  }
}

export async function getRainGrid(
  departmentId: string,
): Promise<GridForecast | null> {
  const bounds = ENABLED_DEPARTMENTS.find(
    (department) => department.id === departmentId,
  )?.bounds;
  return bounds ? getCachedRainGrid(bounds) : null;
}
