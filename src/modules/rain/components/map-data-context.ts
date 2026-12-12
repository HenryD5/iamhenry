"use client";

import { createContext } from "react";
import type { CloudGrid, GridForecast } from "../types/rain.types";

export interface MapDataByDepartment {
  grids: Readonly<Record<string, GridForecast | null>>;
  cloudGrids: Readonly<Record<string, CloudGrid | null>>;
}

/** RainTool lo provee; el cargador de rejillas lo usa al recibir los datos. */
export const MapDataSetterContext = createContext<
  ((mapData: MapDataByDepartment) => void) | null
>(null);
