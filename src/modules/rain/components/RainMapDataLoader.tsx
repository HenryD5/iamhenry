"use client";

import { useContext, useEffect } from "react";
import {
  MapDataSetterContext,
  type MapDataByDepartment,
} from "./map-data-context";

interface RainMapDataLoaderProps {
  mapData: MapDataByDepartment;
}

// Llega por streaming dentro de un Suspense y entrega las rejillas a RainTool.
export function RainMapDataLoader({ mapData }: RainMapDataLoaderProps) {
  const setMapData = useContext(MapDataSetterContext);
  useEffect(() => {
    setMapData?.(mapData);
  }, [mapData, setMapData]);
  return null;
}
