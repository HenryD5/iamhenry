import type {
  DepartmentBounds,
  DepartmentOutline,
  Province,
} from "../types/rain.types";

export function isInsideBounds(
  bounds: DepartmentBounds,
  lat: number,
  lon: number,
): boolean {
  const [[south, west], [north, east]] = bounds;
  return lat >= south && lat <= north && lon >= west && lon <= east;
}

/** Punto dentro del contorno (regla par-impar sobre el anillo). */
export function isInsideOutline(
  outline: DepartmentOutline,
  lat: number,
  lon: number,
): boolean {
  let isInside = false;
  outline.forEach(([lonI, latI], index) => {
    const previous = outline[index === 0 ? outline.length - 1 : index - 1];
    if (!previous) return;
    const [lonJ, latJ] = previous;
    const isCrossing =
      latI > lat !== latJ > lat &&
      lon < ((lonJ - lonI) * (lat - latI)) / (latJ - latI) + lonI;
    if (isCrossing) isInside = !isInside;
  });
  return isInside;
}

export function findNearestProvince(
  provinces: readonly Province[],
  lat: number,
  lon: number,
): Province | undefined {
  let nearest: Province | undefined;
  let nearestDistance = Number.POSITIVE_INFINITY;
  for (const province of provinces) {
    const distance = Math.hypot(province.lat - lat, province.lon - lon);
    if (distance < nearestDistance) {
      nearest = province;
      nearestDistance = distance;
    }
  }
  return nearest;
}

export function getDistanceKm(
  from: { lat: number; lon: number },
  to: { lat: number; lon: number },
): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const deltaLat = radians(to.lat - from.lat);
  const deltaLon = radians(to.lon - from.lon);
  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(radians(from.lat)) *
      Math.cos(radians(to.lat)) *
      Math.sin(deltaLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

/** Recuadro ampliado `margin` grados por cada lado. */
export function expandBounds(
  bounds: DepartmentBounds,
  margin: number,
): DepartmentBounds {
  const [[south, west], [north, east]] = bounds;
  return [
    [south - margin, west - margin],
    [north + margin, east + margin],
  ];
}
