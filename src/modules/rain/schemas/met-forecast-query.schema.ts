import { z } from "zod";
import { ENABLED_DEPARTMENTS } from "../content/departments";
import { isInsideBounds } from "../utils/geo";

// Número decimal escrito (sin cadena vacía ni notación rara): "-5.1945".
const coordinateSchema = z
  .string()
  .regex(/^-?\d{1,3}(\.\d{1,6})?$/)
  .transform(Number);

/**
 * Consulta de `/rain/met-forecast`: solo puntos dentro de un departamento
 * activo, para que nadie use la ruta para pedir a MET Norway cualquier punto.
 */
export const metForecastQuerySchema = z
  .object({ lat: coordinateSchema, lon: coordinateSchema })
  .refine(({ lat, lon }) =>
    ENABLED_DEPARTMENTS.some((department) =>
      isInsideBounds(department.bounds, lat, lon),
    ),
  );
