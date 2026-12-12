import type { z } from "zod";
import type { pointForecastSchema } from "../schemas/open-meteo.schema";

export interface Province {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

/** [[sur, oeste], [norte, este]] */
export type DepartmentBounds = readonly [
  readonly [number, number],
  readonly [number, number],
];

/** Anillo exterior del departamento: pares [longitud, latitud]. */
export type DepartmentOutline = readonly (readonly [number, number])[];

export interface EnabledDepartment {
  id: string;
  name: string;
  isEnabled: true;
  bounds: DepartmentBounds;
  outline: DepartmentOutline;
  provinces: readonly [Province, ...Province[]];
}

export interface DisabledDepartment {
  id: string;
  name: string;
  isEnabled: false;
}

export type Department = EnabledDepartment | DisabledDepartment;

export interface GridPoint {
  lat: number;
  lon: number;
}

export interface GridForecast {
  points: readonly GridPoint[];
  /** Una lista de 13 probabilidades (0-100) por punto. */
  probabilities: readonly (readonly number[])[];
}

/** Nubosidad por hora en un recuadro más amplio que el departamento. */
export interface CloudGrid {
  bounds: DepartmentBounds;
  points: readonly GridPoint[];
  /** 13 valores de nubosidad (0-100 %) por punto. */
  covers: readonly (readonly number[])[];
}

export type PointForecast = z.output<typeof pointForecastSchema>;

export type WeatherIconName =
  | "Sun"
  | "Moon"
  | "CloudSun"
  | "Cloud"
  | "CloudFog"
  | "CloudDrizzle"
  | "CloudRain"
  | "CloudLightning"
  | "CloudSnow";

export type SkyKey =
  | "clear"
  | "partlyCloudy"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "hail"
  | "storm";

export type RainLevel = 0 | 1 | 2 | 3;

export type PointSource = "province" | "map" | "device";

export interface SelectedPoint {
  lat: number;
  lon: number;
  provinceId: string;
  source: PointSource;
}

export interface LightningStrike {
  lat: number;
  lon: number;
  /** Fin del archivo GLM que registró el destello, en milisegundos Unix. */
  time: number;
}

export interface LightningData {
  strikes: readonly LightningStrike[];
  /** Ventana observada, en milisegundos Unix. */
  windowStart: number;
  windowEnd: number;
}

export type SenamhiAlertKind =
  "rain" | "drizzle" | "dayHeat" | "nightHeat" | "cold" | "wind" | "other";

export interface SenamhiAlert {
  id: string;
  number: string;
  title: string;
  kind: SenamhiAlertKind;
  /** true: ya rige; false: emitido, empieza en `start`. */
  isActive: boolean;
  /** Fechas AAAA-MM-DD. */
  start: string;
  end: string;
  /** 1 sin riesgo, 2 amarillo, 3 naranja, 4 rojo. */
  level: number;
  url: string;
}
