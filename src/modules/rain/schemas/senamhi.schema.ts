import { z } from "zod";

// Fila de AVMET_FILAS en la página de avisos de SENAMHI:
// [estado, id, año, título, número, emisión, inicio, fin, horas, nivel].
// Estado: "v" vigente, "e" emitido (por empezar), "" ya terminado.
export const senamhiRowSchema = z.tuple([
  z.string(),
  z.string(),
  z.number(),
  z.string(),
  z.union([z.number(), z.string()]),
  z.string(),
  z.string(),
  z.string(),
  z.union([z.number(), z.string()]),
  z.number(),
]);

export const senamhiRowsSchema = z.array(senamhiRowSchema);

export type SenamhiRow = z.output<typeof senamhiRowSchema>;
