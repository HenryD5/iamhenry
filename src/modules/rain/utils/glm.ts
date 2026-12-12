import { GLM_PRODUCT_PREFIX } from "../content/lightning";

const KEY_TIME_PATTERN =
  /_s(\d{4})(\d{3})(\d{2})(\d{2})(\d{2})\d_e(\d{4})(\d{3})(\d{2})(\d{2})(\d{2})\d_/;

function toUtcMs(
  year: string,
  dayOfYear: string,
  hour: string,
  minute: string,
  second: string,
): number {
  return (
    Date.UTC(Number(year), 0, 1, Number(hour), Number(minute), Number(second)) +
    (Number(dayOfYear) - 1) * 86_400_000
  );
}

/** Carpeta de S3 de una hora UTC: GLM-L2-LCFA/AAAA/DDD/HH/. */
export function getGlmHourPrefix(timeMs: number): string {
  const date = new Date(timeMs);
  const year = date.getUTCFullYear();
  const dayOfYear =
    Math.floor((timeMs - Date.UTC(year, 0, 1)) / 86_400_000) + 1;
  const hour = date.getUTCHours();
  return `${GLM_PRODUCT_PREFIX}/${year}/${String(dayOfYear).padStart(3, "0")}/${String(hour).padStart(2, "0")}/`;
}

/** Inicio y fin del archivo, leídos del nombre (s… y e…). */
export function getGlmKeyTimes(
  key: string,
): { start: number; end: number } | null {
  const match = KEY_TIME_PATTERN.exec(key);
  if (!match) return null;
  const [, sy, sd, sh, sm, ss, ey, ed, eh, em, es] = match;
  if (!sy || !sd || !sh || !sm || !ss || !ey || !ed || !eh || !em || !es) {
    return null;
  }
  return {
    start: toUtcMs(sy, sd, sh, sm, ss),
    end: toUtcMs(ey, ed, eh, em, es),
  };
}

/** Claves de un listado XML de S3 (ListObjectsV2). */
export function parseS3Keys(xml: string): string[] {
  return [...xml.matchAll(/<Key>([^<]+)<\/Key>/g)].flatMap((match) =>
    match[1] ? [match[1]] : [],
  );
}
