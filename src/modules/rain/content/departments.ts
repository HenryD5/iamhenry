import type { Department, EnabledDepartment } from "../types/rain.types";
import { PIURA_OUTLINE } from "./department-outlines";

// Para sumar un departamento: completar bounds, contorno (department-outlines.ts) y provincias y poner isEnabled en true.
export const DEFAULT_DEPARTMENT: EnabledDepartment = {
  id: "piura",
  name: "Piura",
  isEnabled: true,
  bounds: [
    [-6.4, -81.35],
    [-4.05, -79.2],
  ],
  outline: PIURA_OUTLINE,
  provinces: [
    { id: "piura", name: "Piura", lat: -5.1945, lon: -80.6328 },
    { id: "sullana", name: "Sullana", lat: -4.9039, lon: -80.6853 },
    { id: "paita", name: "Paita", lat: -5.0892, lon: -81.1144 },
    { id: "talara", name: "Talara", lat: -4.5772, lon: -81.2719 },
    { id: "sechura", name: "Sechura", lat: -5.5569, lon: -80.8222 },
    {
      id: "morropon",
      name: "Morropón (Chulucanas)",
      lat: -5.0925,
      lon: -80.1625,
    },
    { id: "ayabaca", name: "Ayabaca", lat: -4.64, lon: -79.715 },
    {
      id: "huancabamba",
      name: "Huancabamba",
      lat: -5.2386,
      lon: -79.4508,
    },
  ],
};

export const DEPARTMENTS: readonly Department[] = [
  DEFAULT_DEPARTMENT,
  { id: "tumbes", name: "Tumbes", isEnabled: false },
  { id: "lambayeque", name: "Lambayeque", isEnabled: false },
  { id: "la-libertad", name: "La Libertad", isEnabled: false },
  { id: "lima", name: "Lima", isEnabled: false },
];

export const ENABLED_DEPARTMENTS: readonly EnabledDepartment[] =
  DEPARTMENTS.filter(
    (department): department is EnabledDepartment => department.isEnabled,
  );

export const GRID_STEP_DEGREES = 0.2;
export const REFRESH_INTERVAL_MS = 10 * 60 * 1000;
export const HOURS_ON_MAP = 13;
// Nubes del pronóstico: recuadro 1° más amplio que el departamento para ver lo
// que llega de fuera, con paso grueso y renovación cada hora (~81 puntos en Piura,
// ~1 950 consultas al día; con la rejilla de lluvia queda bajo las 10 000).
export const CLOUD_GRID_MARGIN_DEGREES = 1;
export const CLOUD_GRID_STEP_DEGREES = 0.5;
// Caché de un fallo (Open-Meteo, SENAMHI): el servidor reintenta al minuto.
// `stale` y `expire` de 5 min o más para que siga en el prerender y en el armazón.
export const FAILED_FETCH_CACHE = { stale: 300, revalidate: 60, expire: 600 };
// Límite de las consultas que se hacen al compilar: si el servicio no responde
// cuenta como fallo, antes de que Next corte el prerender y rompa el build.
// Va siempre con `cache: "no-store"`: si queda una respuesta vieja en la caché
// de fetch del build anterior, Next descarta la señal y el límite no se aplica.
export const PRERENDER_FETCH_TIMEOUT_MS = 10_000;
export const HOURS_IN_FORECAST = 24;
// El índice 7 de `daily` es hoy: 0-6 son la semana pasada.
export const TODAY_DAILY_INDEX = 7;
// Perú usa UTC-5 todo el año, sin horario de verano.
export const MET_FALLBACK_UTC_OFFSET_SECONDS = -18_000;
export const LOCATION_MIN_MOVE_KM = 1;
