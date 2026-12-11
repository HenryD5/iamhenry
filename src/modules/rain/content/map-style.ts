export const MAP_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
export const RAIN_IMAGE_SOURCE_ID = "rain-probability";
export const RAIN_IMAGE_LAYER_ID = "rain-probability-layer";
export const CLOUD_IMAGE_SOURCE_ID = "cloud-cover";
export const CLOUD_IMAGE_LAYER_ID = "cloud-cover-layer";
export const RAIN_DROPS_SOURCE_ID = "rain-drops";
export const RAIN_DROPS_LAYER_ID = "rain-drops-layer";
export const RAIN_DROP_IMAGE_ID = "rain-drop";
// Píxeles del canvas de lluvia por celda de la rejilla, en cada eje.
export const RAIN_CANVAS_SCALE = 32;
// Radio del desenfoque de la capa de lluvia, en celdas de la rejilla.
export const RAIN_BLUR_CELLS = 1.5;
// Ancho del difuminado del borde del departamento, en grados (~4 km).
export const RAIN_EDGE_FEATHER_DEGREES = 0.04;
// Las gotas se pintan en uno de cada N puntos de la rejilla, en cada eje.
export const RAIN_DROPS_STRIDE = 2;
export const MAP_PADDING_DESKTOP = {
  top: 16,
  bottom: 16,
  right: 16,
  left: 380,
};
export const MAP_PADDING_MOBILE = { top: 12, bottom: 12, right: 12, left: 12 };
export const DESKTOP_MEDIA_QUERY = "(min-width: 768px)";

// Satélite: banda 13 (infrarrojo limpio) de GOES-East servida por NASA GIBS, sin clave.
// Hay una imagen cada 10 min, con unos 20-30 min de retraso; «default» es la más reciente.
export const SATELLITE_PROTOCOL = "goes-ir";
export const SATELLITE_TILE_URL =
  "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GOES-East_ABI_Band13_Clean_Infrared/default/{time}/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png";
export const SATELLITE_TIME_HEADER = "layer-time-actual";
export const SATELLITE_MAX_ZOOM = 6;
export const SATELLITE_SOURCE_PREFIX = "satellite-ir-";
// Animación: la última hora, una imagen cada 10 min.
export const SATELLITE_FRAME_COUNT = 7;
export const SATELLITE_FRAME_STEP_MINUTES = 10;
export const SATELLITE_FRAME_MS = 700;
export const SATELLITE_LAST_FRAME_HOLD_MS = 1800;
// Temperatura de la cima de la nube (°C) -> color de marca y opacidad.
// Más fría = más alta = más lluvia: celeste (nubes), azul (lluvia), marino (tormenta).
// Escala convencional: nubes en gris (neutral-400); cimas frías que dan lluvia en
// verde, lluvia fuerte en ámbar y tormenta en rojo (success, warning, danger 500).
export const SATELLITE_RAMP_STOPS = [
  { celsius: -12, color: "#A6A9C8", alpha: 0 },
  { celsius: -28, color: "#A6A9C8", alpha: 0.45 },
  { celsius: -36, color: "#7FB800", alpha: 0.55 },
  { celsius: -50, color: "#FFB020", alpha: 0.65 },
  { celsius: -62, color: "#E5484D", alpha: 0.72 },
] as const;

// Rayos: icono de lucide «zap» dibujado en canvas.
export const LIGHTNING_SOURCE_ID = "lightning";
export const LIGHTNING_LAYER_ID = "lightning-layer";
export const LIGHTNING_IMAGE_ID = "lightning-bolt";
export const LIGHTNING_FILL = "#FFD21F";
export const LIGHTNING_STROKE = "#1A1A2E";

// Reproducción del pronóstico sobre el mapa: una hora por segundo y pausa al final.
export const FORECAST_FRAME_MS = 1000;
export const FORECAST_LAST_FRAME_HOLD_MS = 2000;
