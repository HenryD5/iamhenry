// Avisos meteorológicos de SENAMHI: la API pública que usa su web. La lista es
// nacional y no filtra; los departamentos solo vienen en el detalle (`/{id}`).
export const SENAMHI_API_URL =
  "https://servicios.senamhi.gob.pe/api/risks/weather-warnings";
export const SENAMHI_ALERTS_URL =
  "https://observatorio.senamhi.gob.pe/gestion-riesgo-desastres/avisos-meteorologicos";

// Palabras del título oficial -> tipo de aviso en lenguaje sencillo (orden importa).
export const SENAMHI_KIND_RULES = [
  { pattern: /PRECIPITACION|LLUVIA/i, kind: "rain" },
  { pattern: /LLOVIZNA/i, kind: "drizzle" },
  { pattern: /TEMPERATURA NOCTURNA/i, kind: "nightHeat" },
  { pattern: /TEMPERATURA DIURNA/i, kind: "dayHeat" },
  { pattern: /DESCENSO DE TEMPERATURA|HELADA|FRIAJE/i, kind: "cold" },
  { pattern: /VIENTO/i, kind: "wind" },
] as const;

// Niveles de SENAMHI (2 amarillo, 3 naranja, 4 rojo) con tokens del tema.
export const SENAMHI_LEVEL_CLASS: Record<number, string> = {
  1: "bg-neutral-100 text-fg",
  2: "bg-warning-100 text-warning-700",
  3: "bg-warning-500 text-fg",
  4: "bg-danger-500 text-white",
};
