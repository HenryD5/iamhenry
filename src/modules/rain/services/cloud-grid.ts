import "server-only";

import { cacheLife } from "next/cache";
import {
  CLOUD_GRID_MARGIN_DEGREES,
  CLOUD_GRID_STEP_DEGREES,
  ENABLED_DEPARTMENTS,
  FAILED_FETCH_CACHE,
} from "../content/departments";
import type { CloudGrid, DepartmentBounds } from "../types/rain.types";
import { expandBounds } from "../utils/geo";
import { logFetchFailure } from "../utils/fetch-failure";
import { buildGridPoints } from "../utils/grid";
import { withDevGridCache } from "./dev-grid-cache";
import { fetchCloudGrid } from "./open-meteo";

async function getCachedCloudGrid(
  bounds: DepartmentBounds,
): Promise<CloudGrid | null> {
  "use cache";
  // Mismo patrón que la rejilla de lluvia: un fallo se guarda solo un minuto.
  try {
    const cloudBounds = expandBounds(bounds, CLOUD_GRID_MARGIN_DEGREES);
    const grid = await withDevGridCache(
      `cloud-grid:${JSON.stringify(cloudBounds)}`,
      () =>
        fetchCloudGrid(
          cloudBounds,
          buildGridPoints(cloudBounds, CLOUD_GRID_STEP_DEGREES),
        ),
    );
    cacheLife({ stale: 600, revalidate: 3600, expire: 10_800 });
    return grid;
  } catch (error) {
    logFetchFailure("[rain] No se pudo leer la rejilla de nubes", error);
    cacheLife(FAILED_FETCH_CACHE);
    return null;
  }
}

export async function getCloudGrid(
  departmentId: string,
): Promise<CloudGrid | null> {
  const bounds = ENABLED_DEPARTMENTS.find(
    (department) => department.id === departmentId,
  )?.bounds;
  return bounds ? getCachedCloudGrid(bounds) : null;
}
