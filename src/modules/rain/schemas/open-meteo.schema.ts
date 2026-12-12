import { z } from "zod";

// Open-Meteo devuelve null en horas sin dato; se normaliza a 0.
const numberOrZero = z
  .number()
  .nullable()
  .transform((value) => value ?? 0);

export const pointForecastSchema = z.object({
  utc_offset_seconds: z.number(),
  current: z.object({ precipitation: numberOrZero }),
  hourly: z.object({
    time: z.array(z.number()),
    temperature_2m: z.array(numberOrZero),
    apparent_temperature: z.array(numberOrZero),
    weather_code: z.array(numberOrZero),
    precipitation_probability: z.array(numberOrZero),
    precipitation: z.array(numberOrZero),
    is_day: z.array(numberOrZero),
    wind_speed_10m: z.array(numberOrZero),
    uv_index: z.array(numberOrZero),
  }),
  daily: z.object({
    time: z.array(z.number()),
    weather_code: z.array(numberOrZero),
    temperature_2m_max: z.array(numberOrZero),
    temperature_2m_min: z.array(numberOrZero),
    precipitation_sum: z.array(numberOrZero),
    precipitation_probability_max: z.array(numberOrZero),
  }),
});

const gridCellSchema = z.object({
  hourly: z.object({
    precipitation_probability: z.array(numberOrZero).optional(),
    cloud_cover: z.array(numberOrZero).optional(),
  }),
});

// Con un solo punto la API devuelve un objeto; con varios, un array.
export const gridResponseSchema = z.union([
  z.array(gridCellSchema),
  gridCellSchema.transform((cell) => [cell]),
]);
