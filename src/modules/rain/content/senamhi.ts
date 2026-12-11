// Avisos meteorológicos de SENAMHI. No tienen API: la página trae los avisos del
// departamento (parámetro dp) en la variable AVMET_FILAS, que se lee en el servidor.
export const SENAMHI_BASE_URL = "https://www.senamhi.gob.pe/";
export const SENAMHI_ALERTS_PAGE = "aviso-meteorologico";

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
