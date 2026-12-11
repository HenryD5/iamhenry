import * as maplibregl from "maplibre-gl";
import {
  SATELLITE_MAX_ZOOM,
  SATELLITE_PROTOCOL,
  SATELLITE_SOURCE_PREFIX,
  SATELLITE_TILE_URL,
  SATELLITE_TIME_HEADER,
} from "../content/map-style";
import type { DepartmentBounds } from "../types/rain.types";
import { getTileForPoint, toSatelliteOverlay } from "../utils/satellite";

// Cada tesela del satélite se pide a NASA GIBS por este protocolo y se repinta
// en los azules de la leyenda antes de dibujarla: goes-ir://{hora}/{z}/{y}/{x}.
function toTileUrl(url: string): string {
  const [time = "default", z = "", y = "", x = ""] = url
    .slice(`${SATELLITE_PROTOCOL}://`.length)
    .split("/");
  return SATELLITE_TILE_URL.replace("{time}", time)
    .replace("{z}", z)
    .replace("{y}", y)
    .replace("{x}", x);
}

const EMPTY_TILE_SIZE = 256;

maplibregl.addProtocol(SATELLITE_PROTOCOL, async (params, abortController) => {
  const response = await fetch(toTileUrl(params.url), {
    signal: abortController.signal,
  });
  // GIBS responde 404 fuera del disco del satélite o si el fotograma aún no
  // se publica: se dibuja una tesela transparente en lugar de fallar.
  if (response.status === 404) {
    const empty = new OffscreenCanvas(EMPTY_TILE_SIZE, EMPTY_TILE_SIZE);
    const blob = await empty.convertToBlob({ type: "image/png" });
    return { data: await blob.arrayBuffer() };
  }
  if (!response.ok) throw new Error(`GIBS ${response.status}`);
  const bitmap = await createImageBitmap(await response.blob());
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas no disponible");
  context.drawImage(bitmap, 0, 0);
  const image = context.getImageData(0, 0, bitmap.width, bitmap.height);
  toSatelliteOverlay(image.data);
  context.putImageData(image, 0, 0);
  const blob = await canvas.convertToBlob({ type: "image/png" });
  return { data: await blob.arrayBuffer() };
});

/** Hora de la imagen más reciente, leída de una tesela sobre el departamento. */
export async function fetchLatestSatelliteTime(
  bounds: DepartmentBounds,
): Promise<string | null> {
  const [[south, west], [north, east]] = bounds;
  const { x, y } = getTileForPoint(
    (south + north) / 2,
    (west + east) / 2,
    SATELLITE_MAX_ZOOM,
  );
  const response = await fetch(
    toTileUrl(
      `${SATELLITE_PROTOCOL}://default/${SATELLITE_MAX_ZOOM}/${y}/${x}`,
    ),
    { cache: "no-store" },
  );
  if (!response.ok) return null;
  return response.headers.get(SATELLITE_TIME_HEADER);
}

function getLayerId(index: number): string {
  return `${SATELLITE_SOURCE_PREFIX}${index}`;
}

/** Quita los fotogramas anteriores y añade uno por hora, todos invisibles. */
export function setSatelliteFrames(
  map: maplibregl.Map,
  times: readonly string[],
  beforeId: string | undefined,
): void {
  for (let index = 0; map.getLayer(getLayerId(index)); index += 1) {
    map.removeLayer(getLayerId(index));
    map.removeSource(getLayerId(index));
  }
  times.forEach((time, index) => {
    map.addSource(getLayerId(index), {
      type: "raster",
      tiles: [`${SATELLITE_PROTOCOL}://${time}/{z}/{y}/{x}`],
      tileSize: 256,
      maxzoom: SATELLITE_MAX_ZOOM,
    });
    map.addLayer(
      {
        id: getLayerId(index),
        type: "raster",
        source: getLayerId(index),
        paint: {
          "raster-opacity": 0,
          "raster-opacity-transition": { duration: 0 },
          "raster-resampling": "linear",
          "raster-fade-duration": 0,
        },
      },
      beforeId,
    );
  });
}

/** Muestra solo el fotograma `activeIndex` (o ninguno con -1). */
export function showSatelliteFrame(
  map: maplibregl.Map,
  frameCount: number,
  activeIndex: number,
): void {
  for (let index = 0; index < frameCount; index += 1) {
    if (!map.getLayer(getLayerId(index))) continue;
    map.setPaintProperty(
      getLayerId(index),
      "raster-opacity",
      index === activeIndex ? 1 : 0,
    );
  }
}
