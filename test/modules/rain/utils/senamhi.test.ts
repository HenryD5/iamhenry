import { describe, expect, it } from "vitest";
import { senamhiWarningsResponseSchema } from "@/modules/rain/schemas/senamhi.schema";
import {
  coversDepartment,
  isCurrentSenamhiWarning,
  toSenamhiAlerts,
} from "@/modules/rain/utils/senamhi";

function buildWarning(overrides: Record<string, unknown>) {
  return {
    id: 29472,
    number: 529,
    title: "PRECIPITACIONES EN LA COSTA NORTE Y SIERRA",
    status: "Vigente",
    cancelled: false,
    startDate: "21/12/2026 00:00 horas",
    endDate: "23/12/2026 23:59 horas",
    level: { code: 3 },
    ...overrides,
  };
}

describe("avisos de SENAMHI", () => {
  it("deja los vigentes y por empezar, del más grave al más leve", () => {
    const { data } = senamhiWarningsResponseSchema.parse({
      data: [
        buildWarning({}),
        buildWarning({ id: 1, status: "Emitido", level: { code: 4 } }),
        buildWarning({ id: 2, status: "Finalizado" }),
        buildWarning({ id: 3, cancelled: true }),
      ],
    });

    const alerts = toSenamhiAlerts(data.filter(isCurrentSenamhiWarning));

    expect(alerts.map(({ id, isActive }) => [id, isActive])).toEqual([
      ["1", false],
      ["29472", true],
    ]);
    expect(alerts[1]).toMatchObject({
      kind: "rain",
      start: "2026-12-21",
      end: "2026-12-23",
      level: 3,
    });
  });

  it("reconoce el departamento en cualquiera de los días del aviso", () => {
    const detail = {
      maps: [
        { departments: [{ name: "TUMBES" }] },
        { departments: [{ name: "LA LIBERTAD" }] },
      ],
    };

    expect(coversDepartment(detail, "la-libertad")).toBe(true);
    expect(coversDepartment(detail, "piura")).toBe(false);
  });
});
