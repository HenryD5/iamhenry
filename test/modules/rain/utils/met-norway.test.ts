import { describe, expect, it } from "vitest";
import fixture from "../fixtures/met-norway-piura.json";
import {
  estimateRainProbability,
  getMetWeatherCode,
  toPointForecastFromMet,
} from "@/modules/rain/utils/met-norway";
import { metNorwayResponseSchema } from "@/modules/rain/schemas/met-norway.schema";

const response = metNorwayResponseSchema.parse(fixture);
const forecast = toPointForecastFromMet(response, {
  hours: 24,
  pastDays: 7,
  forecastDays: 7,
  utcOffsetSeconds: -18_000,
});

describe("getMetWeatherCode", () => {
  it("normaliza sufijos y familias meteorológicas", () => {
    expect(getMetWeatherCode("clearsky_day")).toBe(0);
    expect(getMetWeatherCode("rainshowers_night")).toBe(81);
    expect(getMetWeatherCode("heavyrainandthunder_polartwilight")).toBe(95);
    expect(getMetWeatherCode("lightsnowshowers_day")).toBe(71);
    expect(getMetWeatherCode("desconocido")).toBe(3);
  });
});

describe("estimateRainProbability", () => {
  it("estima la probabilidad a partir de la intensidad", () => {
    expect([0, 0.1, 0.5, 2].map(estimateRainProbability)).toEqual([
      0, 40, 70, 90,
    ]);
  });
});

describe("toPointForecastFromMet", () => {
  it("construye las series horaria y diaria esperadas", () => {
    expect(forecast.hourly.time).toHaveLength(24);
    expect(forecast.daily.time).toHaveLength(14);
    expect(forecast.hourly.time[0]).toBe(
      Date.parse("2026-12-11T19:00:00Z") / 1000,
    );
    expect(forecast.hourly.temperature_2m.slice(0, 2)).toEqual([31.6, 31.4]);
    expect(forecast.hourly.apparent_temperature.slice(0, 2)).toEqual([
      37, 36.7,
    ]);
    expect(forecast.hourly.weather_code.slice(0, 2)).toEqual([81, 82]);
    expect(forecast.hourly.precipitation.slice(0, 2)).toEqual([0.4, 1.1]);
    expect(forecast.hourly.precipitation_probability.slice(0, 2)).toEqual([
      40, 70,
    ]);
    expect(forecast.hourly.wind_speed_10m[0]).toBeCloseTo(15.84);
    expect(forecast.current.precipitation).toBe(0.4);
  });

  it("sitúa hoy en el índice 7 con medianoche local de Perú", () => {
    expect(forecast.utc_offset_seconds).toBe(-18_000);
    expect(forecast.daily.time[7]).toBe(
      Date.parse("2026-12-11T05:00:00Z") / 1000,
    );
    expect(forecast.daily.temperature_2m_max.slice(0, 7)).toEqual(
      Array.from({ length: 7 }, () => 0),
    );
  });

  it("suma una sola resolución de precipitación por paso", () => {
    const firstDayHourlyTotal = response.properties.timeseries
      .filter((entry) => entry.time < "2026-12-12T05:00:00Z")
      .reduce(
        (total, entry) =>
          total + (entry.data.next_1_hours?.details.precipitation_amount ?? 0),
        0,
      );

    expect(forecast.daily.precipitation_sum[7]).toBeCloseTo(
      firstDayHourlyTotal,
    );
    expect(forecast.daily.precipitation_sum[7]).toBeCloseTo(4.1);
  });
});
