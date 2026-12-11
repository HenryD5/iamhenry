import "server-only";

import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import h5wasm, { Dataset } from "h5wasm/node";
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { ENABLED_DEPARTMENTS } from "../content/departments";
import {
  GLM_BUCKET_URL,
  LIGHTNING_DOWNLOAD_CONCURRENCY,
  LIGHTNING_MARGIN_DEGREES,
  LIGHTNING_WINDOW_MINUTES,
} from "../content/lightning";
import type {
  DepartmentBounds,
  LightningData,
  LightningStrike,
} from "../types/rain.types";
import { expandBounds, isInsideBounds } from "../utils/geo";
import { getGlmHourPrefix, getGlmKeyTimes, parseS3Keys } from "../utils/glm";

async function listGlmKeys(prefix: string): Promise<string[]> {
  const response = await fetch(
    `${GLM_BUCKET_URL}/?list-type=2&prefix=${encodeURIComponent(prefix)}`,
  );
  if (!response.ok) throw new Error(`GLM S3 ${response.status}`);
  return parseS3Keys(await response.text());
}

function readNumbers(entity: unknown): number[] {
  if (!(entity instanceof Dataset)) return [];
  const value = entity.value;
  return ArrayBuffer.isView(value) || Array.isArray(value)
    ? Array.from(value as ArrayLike<number>)
    : [];
}

// La versión de servidor de h5wasm abre archivos desde el disco: cada archivo
// se escribe en una carpeta temporal y se borra al terminar.
async function readFlashes(
  directory: string,
  key: string,
  time: number,
  bounds: DepartmentBounds,
): Promise<LightningStrike[]> {
  const response = await fetch(`${GLM_BUCKET_URL}/${key}`);
  if (!response.ok) throw new Error(`GLM ${response.status}`);
  // Carpeta temporal fuera del proyecto: no debe rastrearse en el build.
  const path = join(
    /*turbopackIgnore: true*/ directory,
    key.split("/").at(-1) ?? "glm.nc",
  );
  await writeFile(path, new Uint8Array(await response.arrayBuffer()));
  const file = new h5wasm.File(path, "r");
  try {
    const lats = readNumbers(file.get("flash_lat"));
    const lons = readNumbers(file.get("flash_lon"));
    return lats.flatMap((lat, index) => {
      const lon = lons[index];
      return lon !== undefined && isInsideBounds(bounds, lat, lon)
        ? [{ lat, lon, time }]
        : [];
    });
  } finally {
    file.close();
    await rm(path, { force: true });
  }
}

async function getCachedLightning(
  bounds: DepartmentBounds,
): Promise<LightningData> {
  "use cache";
  cacheLife({ stale: 120, revalidate: 300, expire: 900 });

  const windowEnd = Date.now();
  const windowStart = windowEnd - LIGHTNING_WINDOW_MINUTES * 60_000;
  const prefixes = [
    ...new Set([getGlmHourPrefix(windowStart), getGlmHourPrefix(windowEnd)]),
  ];
  const files = (await Promise.all(prefixes.map(listGlmKeys)))
    .flat()
    .flatMap((key) => {
      const times = getGlmKeyTimes(key);
      return times && times.end >= windowStart ? [{ key, end: times.end }] : [];
    });
  const area = expandBounds(bounds, LIGHTNING_MARGIN_DEGREES);
  const directory = await mkdtemp(join(tmpdir(), "nimbo-glm-"));
  const strikes: LightningStrike[] = [];
  try {
    for (let i = 0; i < files.length; i += LIGHTNING_DOWNLOAD_CONCURRENCY) {
      const batch = files.slice(i, i + LIGHTNING_DOWNLOAD_CONCURRENCY);
      const results = await Promise.all(
        batch.map(({ key, end }) => readFlashes(directory, key, end, area)),
      );
      strikes.push(...results.flat());
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
  const lastEnd = files.reduce((latest, file) => Math.max(latest, file.end), 0);
  return { strikes, windowStart, windowEnd: lastEnd || windowEnd };
}

// Un fallo no se guarda en la caché: la siguiente visita vuelve a intentarlo.
export async function getLightning(
  departmentId: string,
): Promise<LightningData | null> {
  // Bajar 30 archivos puede tardar más de lo que admite el prerenderizado:
  // los rayos se calculan en la visita (con caché) y el resto de la página sigue estática.
  await connection();
  const bounds = ENABLED_DEPARTMENTS.find(
    (department) => department.id === departmentId,
  )?.bounds;
  if (!bounds) return null;
  try {
    // La carga del WebAssembly es una promesa del módulo: se espera fuera de la caché.
    await h5wasm.ready;
    return await getCachedLightning(bounds);
  } catch (error) {
    console.error("[rain] No se pudieron leer los rayos de GLM", error);
    return null;
  }
}
