import type { DepartmentBounds, GridPoint } from "../types/rain.types";

export function buildGridPoints(
  bounds: DepartmentBounds,
  step: number,
): readonly GridPoint[] {
  const [[south, west], [north, east]] = bounds;
  const rows = Math.ceil((north - south) / step - 1e-9);
  const columns = Math.ceil((east - west) / step - 1e-9);
  const points: GridPoint[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      points.push({
        lat: south + step / 2 + row * step,
        lon: west + step / 2 + column * step,
      });
    }
  }
  return points;
}
