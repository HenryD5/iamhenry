import { SENAMHI_ALERTS_URL, SENAMHI_KIND_RULES } from "../content/senamhi";
import type {
  SenamhiWarning,
  SenamhiWarningDetail,
} from "../schemas/senamhi.schema";
import type { SenamhiAlert, SenamhiAlertKind } from "../types/rain.types";

const ACTIVE_STATUS = "Vigente";
const UPCOMING_STATUS = "Emitido";

export function getSenamhiAlertKind(title: string): SenamhiAlertKind {
  return (
    SENAMHI_KIND_RULES.find(({ pattern }) => pattern.test(title))?.kind ??
    "other"
  );
}

/** Vigente o por empezar, y no anulado. */
export function isCurrentSenamhiWarning({
  status,
  cancelled,
}: SenamhiWarning): boolean {
  return !cancelled && (status === ACTIVE_STATUS || status === UPCOMING_STATUS);
}

/** SENAMHI escribe los departamentos en mayúsculas y sin tildes ("LA LIBERTAD"). */
export function coversDepartment(
  { maps }: SenamhiWarningDetail,
  departmentId: string,
): boolean {
  const departmentName = departmentId.replaceAll("-", " ").toUpperCase();
  return maps.some(({ departments }) =>
    departments.some(({ name }) => name === departmentName),
  );
}

/** Del más grave al más leve; a igual nivel, primero el que empieza antes. */
export function toSenamhiAlerts(
  warnings: readonly SenamhiWarning[],
): SenamhiAlert[] {
  return warnings
    .map(({ id, number, title, status, startDate, endDate, level }) => ({
      id: String(id),
      number: String(number),
      title,
      kind: getSenamhiAlertKind(title),
      isActive: status === ACTIVE_STATUS,
      start: startDate,
      end: endDate,
      level: level.code,
      url: `${SENAMHI_ALERTS_URL}/${id}`,
    }))
    .sort((a, b) => b.level - a.level || a.start.localeCompare(b.start));
}
