"use client";

import { useContext, useEffect } from "react";
import {
  LightningSetterContext,
  type LightningByDepartment,
} from "./lightning-context";

interface RainLightningLoaderProps {
  lightning: LightningByDepartment;
}

// Llega por streaming dentro de un Suspense y entrega los rayos a RainTool.
export function RainLightningLoader({ lightning }: RainLightningLoaderProps) {
  const setLightning = useContext(LightningSetterContext);
  useEffect(() => {
    setLightning?.(lightning);
  }, [lightning, setLightning]);
  return null;
}
