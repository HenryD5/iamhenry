import { describe, expect, it } from "vitest";
import { metForecastQuerySchema } from "@/modules/rain/schemas/met-forecast-query.schema";

describe("metForecastQuerySchema", () => {
  it("acepta un punto dentro de Piura y lo convierte a número", () => {
    const result = metForecastQuerySchema.safeParse({
      lat: "-5.1945",
      lon: "-80.6328",
    });
    expect(result.success && result.data).toEqual({
      lat: -5.1945,
      lon: -80.6328,
    });
  });

  it.each([
    ["vacío", "", ""],
    ["notación exponencial", "1e1", "-80"],
    ["fuera de los departamentos activos", "40.4", "-3.7"],
  ])("rechaza %s", (label, lat, lon) => {
    expect(metForecastQuerySchema.safeParse({ lat, lon }).success).toBe(false);
  });
});
