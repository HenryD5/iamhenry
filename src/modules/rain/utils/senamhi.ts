import {
  SENAMHI_ALERTS_PAGE,
  SENAMHI_BASE_URL,
  SENAMHI_KIND_RULES,
} from "../content/senamhi";
import { senamhiRowsSchema, type SenamhiRow } from "../schemas/senamhi.schema";
import type { SenamhiAlert, SenamhiAlertKind } from "../types/rain.types";

const ROWS_PATTERN = /var AVMET_FILAS = (\[[\s\S]*?\]);/;

/** Lee las filas de avisos embebidas en el HTML de SENAMHI. */
export function parseSenamhiRows(html: string): SenamhiRow[] {
  const match = ROWS_PATTERN.exec(html);
  if (!match?.[1]) throw new Error("SENAMHI: no se encontró AVMET_FILAS");
  return senamhiRowsSchema.parse(JSON.parse(match[1]));
}

export function getSenamhiAlertKind(title: string): SenamhiAlertKind {
  return (
    SENAMHI_KIND_RULES.find(({ pattern }) => pattern.test(title))?.kind ??
    "other"
  );
}

/** Solo avisos vigentes o por empezar, del más grave al más leve. */
export function toSenamhiAlerts(
  rows: readonly SenamhiRow[],
  departmentId: string,
): SenamhiAlert[] {
  return rows
    .flatMap(([status, id, year, title, number, , start, end, , level]) => {
      if (status !== "v" && status !== "e") return [];
      const detailPage =
        status === "v"
          ? "aviso-meteorologico-vigente"
          : "aviso-meteorologico-detalle";
      const url = `${SENAMHI_BASE_URL}?p=${detailPage}&a=${year}&b=${encodeURIComponent(id)}&c=00&d=SENA&dp=${departmentId}`;
      return [
        {
          id,
          number: String(number),
          title,
          kind: getSenamhiAlertKind(title),
          isActive: status === "v",
          start,
          end,
          level,
          url,
        },
      ];
    })
    .sort((a, b) => b.level - a.level || a.start.localeCompare(b.start));
}

export function getSenamhiPageUrl(departmentId: string): string {
  return `${SENAMHI_BASE_URL}?p=${SENAMHI_ALERTS_PAGE}&dp=${departmentId}`;
}
