import "server-only";

import { cacheLife } from "next/cache";
import {
  FAILED_FETCH_CACHE,
  PRERENDER_FETCH_TIMEOUT_MS,
} from "../content/departments";
import { SENAMHI_API_URL } from "../content/senamhi";
import {
  senamhiWarningDetailResponseSchema,
  senamhiWarningsResponseSchema,
  type SenamhiWarning,
  type SenamhiWarningDetail,
} from "../schemas/senamhi.schema";
import type { SenamhiAlert } from "../types/rain.types";
import {
  coversDepartment,
  isCurrentSenamhiWarning,
  toSenamhiAlerts,
} from "../utils/senamhi";

async function fetchSenamhi(url: string): Promise<unknown> {
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(PRERENDER_FETCH_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`SENAMHI ${response.status}`);
  return response.json();
}

async function fetchWarnings(): Promise<SenamhiWarning[]> {
  return senamhiWarningsResponseSchema.parse(
    await fetchSenamhi(SENAMHI_API_URL),
  ).data;
}

async function fetchWarningDetail(id: number): Promise<SenamhiWarningDetail> {
  return senamhiWarningDetailResponseSchema.parse(
    await fetchSenamhi(`${SENAMHI_API_URL}/${id}`),
  ).data.weatherWarning;
}

async function getCachedSenamhiAlerts(
  departmentId: string,
): Promise<SenamhiAlert[] | null> {
  "use cache";
  // Un fallo se devuelve como null (la página muestra solo el enlace) y se
  // guarda un minuto; lanzar dentro de "use cache" rompería el build. Si falta
  // un detalle falla todo: mejor eso que ocultar un aviso sin decirlo.
  try {
    const warnings = (await fetchWarnings()).filter(isCurrentSenamhiWarning);
    const entries = await Promise.all(
      warnings.map(async (warning) => ({
        warning,
        detail: await fetchWarningDetail(warning.id),
      })),
    );
    const alerts = toSenamhiAlerts(
      entries.flatMap(({ warning, detail }) =>
        coversDepartment(detail, departmentId) ? [warning] : [],
      ),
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
