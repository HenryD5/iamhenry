import { IR_COLORMAP } from "../content/ir-colormap";
import {
  SATELLITE_FRAME_COUNT,
  SATELLITE_FRAME_STEP_MINUTES,
  SATELLITE_RAMP_STOPS,
} from "../content/map-style";

type Rgba = [number, number, number, number];

// Las teselas no siempre traen el color exacto de la paleta: se busca el más
// cercano y se recuerda por color reducido a 5 bits por canal.
const CELSIUS_BY_COLOR = new Map<number, number>();

// La paleta repite grises para cimas de -71 a -91 °C y para superficies
// cálidas: un gris del suelo se confundía con tormenta y salían manchas rojas.
// Esos grises fríos se descartan; las tormentas reales traen antes colores.
const LOOKUP_COLORMAP = IR_COLORMAP.filter(
  ([cr, cg, cb, celsius]) => !(cr === cg && cg === cb && celsius < -30),
);

function findNearestCelsius(r: number, g: number, b: number): number {
  let nearest = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;
  for (const [cr, cg, cb, celsius] of LOOKUP_COLORMAP) {
    const distance = (cr - r) ** 2 + (cg - g) ** 2 + (cb - b) ** 2;
    if (distance < nearestDistance) {
      nearest = celsius;
      nearestDistance = distance;
    }
  }
  return nearest;
}

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** Temperatura de la cima de la nube según el color de la paleta de NASA. */
export function getCloudTopCelsius(r: number, g: number, b: number): number {
  const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
  const cached = CELSIUS_BY_COLOR.get(key);
  if (cached !== undefined) return cached;
  const celsius = findNearestCelsius(r, g, b);
  CELSIUS_BY_COLOR.set(key, celsius);
  return celsius;
}

/** Color de marca y opacidad para una temperatura de cima de nube. */
export function getSatelliteRampColor(celsius: number): Rgba {
  const stops = SATELLITE_RAMP_STOPS;
  const first = stops[0];
  const last = stops[stops.length - 1] ?? first;
  if (celsius >= first.celsius) return [0, 0, 0, 0];
  if (celsius <= last.celsius) {
    return [...hexToRgb(last.color), Math.round(last.alpha * 255)];
  }
  for (let i = 1; i < stops.length; i += 1) {
    const from = stops[i - 1];
    const to = stops[i];
    if (!from || !to || celsius < to.celsius) continue;
    const t = (from.celsius - celsius) / (from.celsius - to.celsius);
    const fromRgb = hexToRgb(from.color);
    const toRgb = hexToRgb(to.color);
    return [
      Math.round(fromRgb[0] + (toRgb[0] - fromRgb[0]) * t),
      Math.round(fromRgb[1] + (toRgb[1] - fromRgb[1]) * t),
      Math.round(fromRgb[2] + (toRgb[2] - fromRgb[2]) * t),
      Math.round((from.alpha + (to.alpha - from.alpha) * t) * 255),
    ];
  }
  return [0, 0, 0, 0];
}

/** Pasa una tesela infrarroja de NASA a los azules de la leyenda de lluvia. */
export function toSatelliteOverlay(pixels: Uint8ClampedArray): void {
  for (let offset = 0; offset < pixels.length; offset += 4) {
    const isTransparent = (pixels[offset + 3] ?? 0) === 0;
    const [r, g, b, a] = isTransparent
      ? [0, 0, 0, 0]
      : getSatelliteRampColor(
          getCloudTopCelsius(
            pixels[offset] ?? 0,
            pixels[offset + 1] ?? 0,
            pixels[offset + 2] ?? 0,
          ),
        );
    pixels[offset] = r;
    pixels[offset + 1] = g;
    pixels[offset + 2] = b;
    pixels[offset + 3] = a;
  }
}

/** Horas ISO de la animación: la última hora, de la más antigua a `latestIso`. */
export function getSatelliteFrameTimes(latestIso: string): string[] {
  const latest = new Date(latestIso).getTime();
  return [...Array(SATELLITE_FRAME_COUNT).keys()].map((index) => {
    const offset =
      (SATELLITE_FRAME_COUNT - 1 - index) * SATELLITE_FRAME_STEP_MINUTES;
    return new Date(latest - offset * 60_000)
      .toISOString()
      .replace(".000Z", "Z");
  });
}

/** Tesela de nivel `zoom` (Web Mercator) que contiene el punto. */
export function getTileForPoint(
  lat: number,
  lon: number,
  zoom: number,
): { x: number; y: number } {
  const scale = 2 ** zoom;
  const latRad = (lat * Math.PI) / 180;
  return {
    x: Math.floor(((lon + 180) / 360) * scale),
    y: Math.floor(
      ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) *
        scale,
    ),
  };
}
