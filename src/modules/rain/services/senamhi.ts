import "server-only";

import { cacheLife } from "next/cache";
import {
  FAILED_FETCH_CACHE,
  PRERENDER_FETCH_TIMEOUT_MS,
} from "../content/departments";
import type { SenamhiAlert } from "../types/rain.types";
import {
  getSenamhiPageUrl,
  parseSenamhiRows,
  toSenamhiAlerts,
} from "../utils/senamhi";

async function getCachedSenamhiAlerts(
  departmentId: string,
): Promise<SenamhiAlert[] | null> {
  "use cache";
  // Un fallo se devuelve como null (la página muestra solo el enlace) y se
  // guarda un minuto; lanzar dentro de "use cache" rompería el build.
  try {
    const response = await fetch(getSenamhiPageUrl(departmentId), {
      cache: "no-store",
      signal: AbortSignal.timeout(PRERENDER_FETCH_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`SENAMHI ${response.status}`);
    const alerts = toSenamhiAlerts(
      parseSenamhiRows(await response.text()),
      departmentId,
    );
    // SENAMHI emite avisos pocas veces al día.
    cacheLife({ stale: 900, revalidate: 3600, expire: 21_600 });
    return alerts;
  } catch (error) {
    console.error("[rain] No se pudieron leer los avisos de SENAMHI", error);
    cacheLife(FAILED_FETCH_CACHE);
    return null;
  }
}

export async function getSenamhiAlerts(
  departmentId: string,
): Promise<SenamhiAlert[] | null> {
  return getCachedSenamhiAlerts(departmentId);
}
