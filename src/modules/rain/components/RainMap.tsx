"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import * as maplibregl from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import {
  CLOUD_IMAGE_LAYER_ID,
  CLOUD_IMAGE_SOURCE_ID,
  DESKTOP_MEDIA_QUERY,
  LIGHTNING_FILL,
  LIGHTNING_IMAGE_ID,
  LIGHTNING_LAYER_ID,
  LIGHTNING_SOURCE_ID,
  LIGHTNING_STROKE,
  MAP_PADDING_DESKTOP,
  MAP_PADDING_MOBILE,
  MAP_STYLE_URL,
  RAIN_BLUR_CELLS,
  RAIN_CANVAS_SCALE,
  RAIN_DROP_IMAGE_ID,
  RAIN_DROPS_LAYER_ID,
  RAIN_DROPS_SOURCE_ID,
  RAIN_DROPS_STRIDE,
  RAIN_EDGE_FEATHER_DEGREES,
  RAIN_IMAGE_LAYER_ID,
  RAIN_IMAGE_SOURCE_ID,
  SATELLITE_FRAME_MS,
  SATELLITE_LAST_FRAME_HOLD_MS,
} from "../content/map-style";
import { REFRESH_INTERVAL_MS } from "../content/departments";
import { RAIN_LEVEL_FILL } from "../content/rain-levels";
import messages from "../locales/es.json";
import type {
  CloudGrid,
  DepartmentBounds,
  DepartmentOutline,
  GridForecast,
  LightningData,
} from "../types/rain.types";
import { isInsideOutline } from "../utils/geo";
import { getSatelliteFrameTimes } from "../utils/satellite";
import {
  buildCloudPixels,
  buildRainPixels,
  getGridLayout,
  getRainCanvasSize,
  selectDropPoints,
} from "../utils/rain-raster";
import {
  fetchLatestSatelliteTime,
  setSatelliteFrames,
  showSatelliteFrame,
} from "./satellite-layer";

// Next empaqueta MapLibre en otra carpeta y su ruta por defecto al worker da 404:
// se le indica el archivo real del paquete, que el bundler sirve como recurso.
maplibregl.setWorkerUrl(
  new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href,
);

export type MapMode = "now" | "forecast";

interface RainMapProps {
  bounds: DepartmentBounds;
  outline: DepartmentOutline;
  grid: GridForecast | null;
  cloudGrid: CloudGrid | null;
  hourIndex: number;
  point: { lat: number; lon: number };
  mode: MapMode;
  isSatellitePlaying: boolean;
  lightning: LightningData | null;
  isLightningVisible: boolean;
  onSatelliteFrame: (iso: string | null) => void;
  onSelectPoint: (lat: number, lon: number) => void;
}

const TRANSPARENT_PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const DROP_ICON_SIZE = 28;
const DROP_PATH =
  "M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5S12.5 5.5 12 3c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7Z";
const PIN_CLASS =
  "size-[1.15rem] cursor-pointer rounded-full border-[3px] border-white bg-tertiary-500 shadow-medium";

// En escritorio el panel «ahora» tapa la esquina superior izquierda del mapa.
function getPadding() {
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches
    ? MAP_PADDING_DESKTOP
    : MAP_PADDING_MOBILE;
}

function toLngLatBounds(bounds: DepartmentBounds): maplibregl.LngLatBoundsLike {
  const [[south, west], [north, east]] = bounds;
  return [
    [west, south],
    [east, north],
  ];
}

function getImageCoordinates(
  bounds: DepartmentBounds,
): [[number, number], [number, number], [number, number], [number, number]] {
  const [[south, west], [north, east]] = bounds;
  return [
    [west, north],
    [east, north],
    [east, south],
    [west, south],
  ];
}

function drawDropIcon(): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = DROP_ICON_SIZE;
  canvas.height = DROP_ICON_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return new ImageData(DROP_ICON_SIZE, DROP_ICON_SIZE);
  const scale = DROP_ICON_SIZE / 24;
  context.scale(scale, scale);
  const path = new Path2D(DROP_PATH);
  context.fillStyle = "#ffffff";
  context.fill(path);
  context.lineWidth = 1.8;
  context.lineJoin = "round";
  context.strokeStyle = RAIN_LEVEL_FILL[3];
  context.stroke(path);
  return context.getImageData(0, 0, DROP_ICON_SIZE, DROP_ICON_SIZE);
}

const BOLT_PATH =
  "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z";

function drawBoltIcon(): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = DROP_ICON_SIZE;
  canvas.height = DROP_ICON_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return new ImageData(DROP_ICON_SIZE, DROP_ICON_SIZE);
  const scale = DROP_ICON_SIZE / 24;
  context.scale(scale, scale);
  const path = new Path2D(BOLT_PATH);
  context.fillStyle = LIGHTNING_FILL;
  context.fill(path);
  context.lineWidth = 1.6;
  context.lineJoin = "round";
  context.strokeStyle = LIGHTNING_STROKE;
  context.stroke(path);
  return context.getImageData(0, 0, DROP_ICON_SIZE, DROP_ICON_SIZE);
}

function createPinElement(): HTMLDivElement {
  const element = document.createElement("div");
  element.className = PIN_CLASS;
  element.setAttribute("role", "img");
  element.setAttribute("aria-label", messages.map.pin);
  return element;
}

// Deja la lluvia solo dentro del contorno, con el borde difuminado.
function clipToOutline(
  context: CanvasRenderingContext2D,
  outline: DepartmentOutline,
  bounds: DepartmentBounds,
) {
  const { width, height } = context.canvas;
  const [[south, west], [north, east]] = bounds;
  const pixelsPerDegree = width / (east - west);
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const maskContext = mask.getContext("2d");
  if (!maskContext) return;
  maskContext.filter = `blur(${RAIN_EDGE_FEATHER_DEGREES * pixelsPerDegree}px)`;
  maskContext.beginPath();
  outline.forEach(([lon, lat], index) => {
    const x = ((lon - west) / (east - west)) * width;
    const y = ((north - lat) / (north - south)) * height;
    if (index === 0) maskContext.moveTo(x, y);
    else maskContext.lineTo(x, y);
  });
  maskContext.closePath();
  maskContext.fillStyle = "#000000";
  maskContext.fill();
  context.globalCompositeOperation = "destination-in";
  context.drawImage(mask, 0, 0);
  context.globalCompositeOperation = "source-over";
}

function renderRainDataUrl(
  grid: GridForecast,
  hourIndex: number,
  bounds: DepartmentBounds,
  outline: DepartmentOutline,
): string | null {
  const layout = getGridLayout(grid);
  if (!layout) return null;
  const { width, height } = getRainCanvasSize(layout, RAIN_CANVAS_SCALE);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.putImageData(
    new ImageData(
      buildRainPixels(grid, hourIndex, bounds, width, height),
      width,
    ),
    0,
    0,
  );
  // Los modelos repiten el mismo valor en puntos vecinos y dejan mesetas
  // cuadradas: un desenfoque de ~1,5 celdas las convierte en una mancha continua.
  const smooth = document.createElement("canvas");
  smooth.width = width;
  smooth.height = height;
  const smoothContext = smooth.getContext("2d");
  if (!smoothContext) return canvas.toDataURL("image/png");
  smoothContext.filter = `blur(${RAIN_CANVAS_SCALE * RAIN_BLUR_CELLS}px)`;
  smoothContext.drawImage(canvas, 0, 0);
  smoothContext.filter = "none";
  clipToOutline(smoothContext, outline, bounds);
  return smooth.toDataURL("image/png");
}

// Nubes del pronóstico: sin recorte al departamento (se ve lo que llega de
// fuera), suavizadas y con el borde del recuadro difuminado.
function renderCloudDataUrl(
  cloudGrid: CloudGrid,
  hourIndex: number,
): string | null {
  const layout = getGridLayout(cloudGrid);
  if (!layout) return null;
  const { width, height } = getRainCanvasSize(layout, RAIN_CANVAS_SCALE);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.putImageData(
    new ImageData(buildCloudPixels(cloudGrid, hourIndex, width, height), width),
    0,
    0,
  );
  const smooth = document.createElement("canvas");
  smooth.width = width;
  smooth.height = height;
  const smoothContext = smooth.getContext("2d");
  if (!smoothContext) return canvas.toDataURL("image/png");
  smoothContext.filter = `blur(${RAIN_CANVAS_SCALE * RAIN_BLUR_CELLS}px)`;
  smoothContext.drawImage(canvas, 0, 0);
  // Máscara con el borde difuminado una celda para que el recuadro no se note.
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const maskContext = mask.getContext("2d");
  if (maskContext) {
    maskContext.filter = `blur(${RAIN_CANVAS_SCALE / 2}px)`;
    maskContext.fillStyle = "#000000";
    maskContext.fillRect(
      RAIN_CANVAS_SCALE,
      RAIN_CANVAS_SCALE,
      width - RAIN_CANVAS_SCALE * 2,
      height - RAIN_CANVAS_SCALE * 2,
    );
    smoothContext.filter = "none";
    smoothContext.globalCompositeOperation = "destination-in";
    smoothContext.drawImage(mask, 0, 0);
  }
  return smooth.toDataURL("image/png");
}

export function RainMap({
  bounds,
  outline,
  grid,
  cloudGrid,
  hourIndex,
  point,
  mode,
  isSatellitePlaying,
  lightning,
  isLightningVisible,
  onSatelliteFrame,
  onSelectPoint,
}: RainMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const pinRef = useRef<maplibregl.Marker | null>(null);
  const onSelectPointRef = useRef(onSelectPoint);
  // El mapa ya cargado; en desarrollo React lo crea dos veces y los efectos
  // deben trabajar solo con el que terminó de cargar.
  const [readyMap, setReadyMap] = useState<maplibregl.Map | null>(null);

  const onSatelliteFrameRef = useRef(onSatelliteFrame);
  const firstSymbolIdRef = useRef<string | undefined>(undefined);
  const [satelliteTimes, setSatelliteTimes] = useState<readonly string[]>([]);
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    onSelectPointRef.current = onSelectPoint;
    onSatelliteFrameRef.current = onSatelliteFrame;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const map = new maplibregl.Map({
      container,
      style: MAP_STYLE_URL,
      bounds: toLngLatBounds(bounds),
      fitBoundsOptions: { padding: getPadding(), animate: false },
      scrollZoom: false,
      dragRotate: false,
      pitchWithRotate: false,
      attributionControl: false,
    });
    map.touchZoomRotate.disableRotation();
    map.touchPitch.disable();
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "top-right",
    );
    map.addControl(
      new maplibregl.AttributionControl({
        compact: true,
        customAttribution: messages.map.attribution,
      }),
      "bottom-left",
    );
    pinRef.current = new maplibregl.Marker({ element: createPinElement() })
      .setLngLat([point.lon, point.lat])
      .addTo(map);
    map.on("click", (event) => {
      onSelectPointRef.current(event.lngLat.lat, event.lngLat.lng);
    });
    map.on("load", () => {
      // Al crearse, el contenedor aún puede no tener su alto final.
      map.resize();
      map.fitBounds(toLngLatBounds(bounds), {
        padding: getPadding(),
        animate: false,
      });
      const styleLayers = map.getStyle().layers;
      // El estilo rotula en inglés cuando existe `name:en`: se prefiere el español.
      styleLayers
        .filter(
          (layer) =>
            layer.type === "symbol" && layer.layout?.["text-field"] != null,
        )
        .forEach((layer) =>
          map.setLayoutProperty(layer.id, "text-field", [
            "coalesce",
            ["get", "name:es"],
            ["get", "name"],
          ]),
        );
      const firstSymbol = styleLayers.find((layer) => layer.type === "symbol");
      firstSymbolIdRef.current = firstSymbol?.id;
      map.addSource(CLOUD_IMAGE_SOURCE_ID, {
        type: "image",
        url: TRANSPARENT_PIXEL,
        coordinates: getImageCoordinates(bounds),
      });
      map.addLayer(
        {
          id: CLOUD_IMAGE_LAYER_ID,
          type: "raster",
          source: CLOUD_IMAGE_SOURCE_ID,
          paint: { "raster-resampling": "linear", "raster-fade-duration": 0 },
        },
        firstSymbol?.id,
      );
      map.addSource(RAIN_IMAGE_SOURCE_ID, {
        type: "image",
        url: TRANSPARENT_PIXEL,
        coordinates: getImageCoordinates(bounds),
      });
      map.addLayer(
        {
          id: RAIN_IMAGE_LAYER_ID,
          type: "raster",
          source: RAIN_IMAGE_SOURCE_ID,
          paint: { "raster-resampling": "linear", "raster-fade-duration": 0 },
        },
        firstSymbol?.id,
      );
      map.addImage(RAIN_DROP_IMAGE_ID, drawDropIcon(), { pixelRatio: 2 });
      map.addSource(RAIN_DROPS_SOURCE_ID, {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: RAIN_DROPS_LAYER_ID,
        type: "symbol",
        source: RAIN_DROPS_SOURCE_ID,
        layout: {
          "icon-image": RAIN_DROP_IMAGE_ID,
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
        },
      });
      map.addImage(LIGHTNING_IMAGE_ID, drawBoltIcon(), { pixelRatio: 2 });
      map.addSource(LIGHTNING_SOURCE_ID, {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: LIGHTNING_LAYER_ID,
        type: "symbol",
        source: LIGHTNING_SOURCE_ID,
        layout: {
          visibility: "none",
          "icon-image": LIGHTNING_IMAGE_ID,
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
        },
      });
      // La atribución compacta arranca abierta y tapa la leyenda en móvil.
      const attribution = map
        .getContainer()
        .querySelector(".maplibregl-ctrl-attrib");
      attribution?.removeAttribute("open");
      attribution?.classList.remove("maplibregl-compact-show");
      setReadyMap(map);
    });
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      pinRef.current = null;
      setReadyMap(null);
    };
    // El mapa se crea una sola vez; bounds y punto se sincronizan en los efectos de abajo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Modo «Ahora»: la última hora del satélite; se renueva cada 10 minutos.
  useEffect(() => {
    if (!readyMap || mode !== "now") return;
    let isCancelled = false;
    async function loadFrames() {
      const latest = await fetchLatestSatelliteTime(bounds).catch(() => null);
      if (isCancelled) return;
      if (!latest) {
        onSatelliteFrameRef.current(null);
        return;
      }
      const times = getSatelliteFrameTimes(latest);
      setSatelliteTimes(times);
      setFrameIndex(times.length - 1);
    }
    void loadFrames();
    const intervalId = setInterval(loadFrames, REFRESH_INTERVAL_MS);
    return () => {
      isCancelled = true;
      clearInterval(intervalId);
    };
  }, [readyMap, mode, bounds]);

  useEffect(() => {
    const map = readyMap;
    if (!map || satelliteTimes.length === 0) return;
    setSatelliteFrames(map, satelliteTimes, firstSymbolIdRef.current);
  }, [readyMap, satelliteTimes]);

  // Avanza los fotogramas; en el último se detiene un poco antes de volver a empezar.
  useEffect(() => {
    if (mode !== "now" || !isSatellitePlaying || satelliteTimes.length < 2) {
      return;
    }
    const isLast = frameIndex === satelliteTimes.length - 1;
    const timeoutId = setTimeout(
      () => setFrameIndex((frameIndex + 1) % satelliteTimes.length),
      isLast ? SATELLITE_LAST_FRAME_HOLD_MS : SATELLITE_FRAME_MS,
    );
    return () => clearTimeout(timeoutId);
  }, [mode, isSatellitePlaying, frameIndex, satelliteTimes]);

  useEffect(() => {
    const map = readyMap;
    if (!map) return;
    const isNow = mode === "now";
    const shownIndex = isSatellitePlaying
      ? frameIndex
      : satelliteTimes.length - 1;
    showSatelliteFrame(map, satelliteTimes.length, isNow ? shownIndex : -1);
    onSatelliteFrameRef.current(
      isNow ? (satelliteTimes[shownIndex] ?? null) : null,
    );
    const rainVisibility = isNow ? "none" : "visible";
    map.setLayoutProperty(RAIN_IMAGE_LAYER_ID, "visibility", rainVisibility);
    map.setLayoutProperty(CLOUD_IMAGE_LAYER_ID, "visibility", rainVisibility);
    map.setLayoutProperty(RAIN_DROPS_LAYER_ID, "visibility", rainVisibility);
  }, [readyMap, mode, isSatellitePlaying, frameIndex, satelliteTimes]);

  useEffect(() => {
    const map = readyMap;
    if (!map) return;
    map.setLayoutProperty(
      LIGHTNING_LAYER_ID,
      "visibility",
      isLightningVisible ? "visible" : "none",
    );
    map.getSource<maplibregl.GeoJSONSource>(LIGHTNING_SOURCE_ID)?.setData({
      type: "FeatureCollection",
      features: (lightning?.strikes ?? []).map(({ lat, lon, time }) => ({
        type: "Feature",
        properties: { time },
        geometry: { type: "Point", coordinates: [lon, lat] },
      })),
    });
  }, [readyMap, isLightningVisible, lightning]);

  useEffect(() => {
    mapRef.current?.fitBounds(toLngLatBounds(bounds), {
      padding: getPadding(),
    });
  }, [bounds]);

  useEffect(() => {
    pinRef.current?.setLngLat([point.lon, point.lat]);
  }, [point.lat, point.lon]);

  useEffect(() => {
    const map = readyMap;
    if (!map) return;
    const imageSource =
      map.getSource<maplibregl.ImageSource>(RAIN_IMAGE_SOURCE_ID);
    const dropsSource =
      map.getSource<maplibregl.GeoJSONSource>(RAIN_DROPS_SOURCE_ID);
    const url = grid
      ? renderRainDataUrl(grid, hourIndex, bounds, outline)
      : null;
    imageSource?.updateImage({
      url: url ?? TRANSPARENT_PIXEL,
      coordinates: getImageCoordinates(bounds),
    });
    const drops = grid
      ? selectDropPoints(grid, hourIndex, RAIN_DROPS_STRIDE).filter(
          ({ lat, lon }) => isInsideOutline(outline, lat, lon),
        )
      : [];
    dropsSource?.setData({
      type: "FeatureCollection",
      features: drops.map(({ lat, lon, probability }) => ({
        type: "Feature",
        properties: { probability },
        geometry: { type: "Point", coordinates: [lon, lat] },
      })),
    });
  }, [readyMap, grid, hourIndex, bounds, outline]);

  useEffect(() => {
    const map = readyMap;
    if (!map) return;
    const url = cloudGrid ? renderCloudDataUrl(cloudGrid, hourIndex) : null;
    map.getSource<maplibregl.ImageSource>(CLOUD_IMAGE_SOURCE_ID)?.updateImage({
      url: url ?? TRANSPARENT_PIXEL,
      coordinates: getImageCoordinates(cloudGrid?.bounds ?? bounds),
    });
  }, [readyMap, cloudGrid, hourIndex, bounds]);

  return (
    <div
      className="absolute inset-0 bg-neutral-200"
      role="region"
      aria-label={messages.map.label}
    >
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
