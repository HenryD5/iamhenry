import { z } from "zod";

const forecastPeriodSchema = z.object({
  summary: z.object({ symbol_code: z.string() }),
  details: z.object({
    precipitation_amount: z.number().optional(),
    air_temperature_max: z.number().optional(),
    air_temperature_min: z.number().optional(),
  }),
});

export const metNorwayResponseSchema = z.object({
  properties: z.object({
    timeseries: z.array(
      z.object({
        time: z.iso.datetime(),
        data: z.object({
          instant: z.object({
            details: z.object({
              air_temperature: z.number(),
              apparent_air_temperature: z.number().optional(),
              wind_speed: z.number(),
              ultraviolet_index_clear_sky: z.number().optional(),
            }),
          }),
          next_1_hours: forecastPeriodSchema.optional(),
          next_6_hours: forecastPeriodSchema.optional(),
        }),
      }),
    ),
  }),
});

export type MetNorwayResponse = z.output<typeof metNorwayResponseSchema>;
