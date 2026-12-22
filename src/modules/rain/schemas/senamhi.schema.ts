import { z } from "zod";

// Fechas de la lista: "21/12/2026 00:00 horas" -> "2026-12-21".
const senamhiDateSchema = z
  .string()
  .regex(/^\d{2}\/\d{2}\/\d{4}/)
  .transform((value) => value.slice(0, 10).split("/").reverse().join("-"));

const senamhiWarningSchema = z.object({
  id: z.number(),
  number: z.number(),
  title: z.string(),
  /** "Vigente", "Emitido" (por empezar) u otro ya terminado. */
  status: z.string(),
  cancelled: z.boolean(),
  startDate: senamhiDateSchema,
  endDate: senamhiDateSchema,
  level: z.object({ code: z.number() }),
});

export const senamhiWarningsResponseSchema = z.object({
  data: z.array(senamhiWarningSchema),
});

// El detalle trae un mapa por día, cada uno con los departamentos que abarca.
export const senamhiWarningDetailResponseSchema = z.object({
  data: z.object({
    weatherWarning: z.object({
      maps: z
        .array(
          z.object({ departments: z.array(z.object({ name: z.string() })) }),
        )
        .min(1),
    }),
  }),
});

export type SenamhiWarning = z.output<typeof senamhiWarningSchema>;
export type SenamhiWarningDetail = z.output<
  typeof senamhiWarningDetailResponseSchema
>["data"]["weatherWarning"];
