import {
  CLOUD_RAMP,
  RAIN_LEVEL_THRESHOLDS,
  RAIN_RAMP_STOPS,
} from "../content/rain-levels";
import type {
  CloudGrid,
  DepartmentBounds,
  GridForecast,
  GridPoint,
} from "../types/rain.types";

export interface GridLayout {
  rows: number;
  columns: number;
  firstLat: number;
  firstLon: number;
  stepLat: number;
  stepLon: number;
}

export interface DropPoint {
  lat: number;
  lon: number;
  probability: number;
}

export type Rgba = readonly [number, number, number, number];

/** Deduce filas, columnas y paso de una rejilla ordenada por filas de sur a norte. */
export function getGridLayout(grid: {
  points: readonly GridPoint[];
}): GridLayout | null {
  const [first, second] = grid.points;
  if (!first || !second) return null;
  const columns = grid.points.filter((point) => point.lat === first.lat).length;
  const rows = Math.floor(grid.points.length / columns);
  const stepLon = second.lon - first.lon;
  const next = grid.points[columns];
  return {
    rows,
    columns,
    firstLat: first.lat,
    firstLon: first.lon,
    stepLat: next ? next.lat - first.lat : stepLon,
    stepLon,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function getHourValues(grid: GridForecast, hourIndex: number): number[] {
  return grid.probabilities.map((hours) => hours[hourIndex] ?? 0);
}

/** Gris de nubes con opacidad según la nubosidad; alfa 0-255. */
export function getCloudColor(cover: number): Rgba {
  const { color, minCover, maxCover, maxAlpha } = CLOUD_RAMP;
  const t = clamp((cover - minCover) / (maxCover - minCover), 0, 1);
  return [...hexToRgb(color), Math.round(t * maxAlpha * 255)];
}

/** Píxeles RGBA de nubes (fila superior = norte) sobre el recuadro de la rejilla. */
export function buildCloudPixels(
  grid: CloudGrid,
  hourIndex: number,
  width: number,
  height: number,
): Uint8ClampedArray<ArrayBuffer> {
  const pixels = new Uint8ClampedArray(width * height * 4);
  const layout = getGridLayout(grid);
  if (!layout) return pixels;
  const values = grid.covers.map((hours) => hours[hourIndex] ?? 0);
  const [[south, west], [north, east]] = grid.bounds;
  for (let y = 0; y < height; y += 1) {
    const lat = north - ((y + 0.5) / height) * (north - south);
    for (let x = 0; x < width; x += 1) {
      const lon = west + ((x + 0.5) / width) * (east - west);
      const [r, g, b, a] = getCloudColor(
        interpolateProbability(layout, values, lat, lon),
      );
      const offset = (y * width + x) * 4;
      pixels[offset] = r;
      pixels[offset + 1] = g;
      pixels[offset + 2] = b;
      pixels[offset + 3] = a;
    }
  }
  return pixels;
}

/** Interpolación bilineal de la probabilidad entre los cuatro puntos más cercanos. */
export function interpolateProbability(
  layout: GridLayout,
  values: readonly number[],
  lat: number,
  lon: number,
): number {
  const x = clamp(
    (lon - layout.firstLon) / layout.stepLon,
    0,
    layout.columns - 1,
  );
  const y = clamp((lat - layout.firstLat) / layout.stepLat, 0, layout.rows - 1);
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(x0 + 1, layout.columns - 1);
  const y1 = Math.min(y0 + 1, layout.rows - 1);
  const fx = x - x0;
  const fy = y - y0;
  const at = (row: number, column: number) =>
    values[row * layout.columns + column] ?? 0;
  const south = at(y0, x0) * (1 - fx) + at(y0, x1) * fx;
  const north = at(y1, x0) * (1 - fx) + at(y1, x1) * fx;
  return south * (1 - fy) + north * fy;
}

function hexToRgb(hex: string): readonly [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** Color de la rampa para una probabilidad; alfa 0-255. */
export function getRampColor(probability: number): Rgba {
  const stops = RAIN_RAMP_STOPS;
  const nextIndex = stops.findIndex((stop) => probability <= stop.probability);
  const to = stops[nextIndex];
  const from = stops[nextIndex - 1];
  if (nextIndex === 0 && to) return [...hexToRgb(to.color), 0];
  if (!to || !from) {
    // Por encima de la última parada se mantiene el color y la opacidad máxima.
    const last = stops[stops.length - 1];
    return last
      ? [...hexToRgb(last.color), Math.round(last.alpha * 255)]
      : [0, 0, 0, 0];
  }
  const t =
    (probability - from.probability) / (to.probability - from.probability);
  const [r1, g1, b1] = hexToRgb(from.color);
  const [r2, g2, b2] = hexToRgb(to.color);
  return [
    Math.round(r1 + (r2 - r1) * t),
    Math.round(g1 + (g2 - g1) * t),
    Math.round(b1 + (b2 - b1) * t),
    Math.round((from.alpha + (to.alpha - from.alpha) * t) * 255),
  ];
}

/** Tamaño del canvas: `scale` píxeles por celda de la rejilla. */
export function getRainCanvasSize(
  layout: GridLayout,
  scale: number,
): { width: number; height: number } {
  return { width: layout.columns * scale, height: layout.rows * scale };
}

/** Píxeles RGBA (fila superior = norte) que cubren el bbox del departamento. */
export function buildRainPixels(
  grid: GridForecast,
  hourIndex: number,
  bounds: DepartmentBounds,
  width: number,
  height: number,
): Uint8ClampedArray<ArrayBuffer> {
  const pixels = new Uint8ClampedArray(width * height * 4);
  const layout = getGridLayout(grid);
  if (!layout) return pixels;
  const values = getHourValues(grid, hourIndex);
  const [[south, west], [north, east]] = bounds;
  for (let y = 0; y < height; y += 1) {
    const lat = north - ((y + 0.5) / height) * (north - south);
    for (let x = 0; x < width; x += 1) {
      const lon = west + ((x + 0.5) / width) * (east - west);
      const [r, g, b, a] = getRampColor(
        interpolateProbability(layout, values, lat, lon),
      );
      const offset = (y * width + x) * 4;
      pixels[offset] = r;
      pixels[offset + 1] = g;
      pixels[offset + 2] = b;
      pixels[offset + 3] = a;
    }
  }
  return pixels;
}

/** Puntos con probabilidad alta, en uno de cada `stride` puntos por eje. */
export function selectDropPoints(
  grid: GridForecast,
  hourIndex: number,
  stride: number,
): readonly DropPoint[] {
  const layout = getGridLayout(grid);
  if (!layout) return [];
  const threshold = RAIN_LEVEL_THRESHOLDS[2];
  const drops: DropPoint[] = [];
  grid.points.forEach(({ lat, lon }, index) => {
    const row = Math.floor(index / layout.columns);
    const column = index % layout.columns;
    if (row % stride !== 0 || column % stride !== 0) return;
    const probability = grid.probabilities[index]?.[hourIndex] ?? 0;
    if (probability >= threshold) drops.push({ lat, lon, probability });
  });
  return drops;
}
