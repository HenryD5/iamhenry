import type { RainLevel } from "../types/rain.types";

// Umbrales de probabilidad (%) para pasar al nivel 1, 2 y 3.
export const RAIN_LEVEL_THRESHOLDS = [20, 50, 80] as const;

// Escala convencional verde -> ámbar -> rojo con los tokens de theme.css
// (neutral-200, success-500, warning-500, danger-500). MapLibre y el canvas
// necesitan valores literales, por eso se repiten aquí.
export const RAIN_LEVEL_FILL: Record<RainLevel, string> = {
  0: "#E2E0EE",
  1: "#7FB800",
  2: "#FFB020",
  3: "#E5484D",
};

// Rampa de la capa continua: probabilidad (%) -> color y opacidad.
// Por debajo de la primera parada la capa es transparente.
export const RAIN_RAMP_STOPS = [
  { probability: 10, color: RAIN_LEVEL_FILL[1], alpha: 0 },
  { probability: 20, color: RAIN_LEVEL_FILL[1], alpha: 0.35 },
  { probability: 50, color: RAIN_LEVEL_FILL[2], alpha: 0.45 },
  { probability: 80, color: RAIN_LEVEL_FILL[3], alpha: 0.5 },
] as const;

// Nubes del pronóstico, bajo la lluvia: gris neutral-500 que se hace visible
// desde 40 % de nubosidad. Al reproducir las horas se ve cómo avanzan.
export const CLOUD_RAMP = {
  color: "#767891",
  minCover: 40,
  maxCover: 100,
  maxAlpha: 0.38,
} as const;

// Clases de la leyenda por nivel (mismos tokens).
export const RAIN_LEVEL_SWATCH_CLASS: Record<RainLevel, string> = {
  0: "bg-neutral-200",
  1: "bg-success-500",
  2: "bg-warning-500",
  3: "bg-danger-500",
};

export const RAIN_LEVEL_KEYS = {
  0: "none",
  1: "maybe",
  2: "likely",
  3: "almostSure",
} as const satisfies Record<RainLevel, string>;
