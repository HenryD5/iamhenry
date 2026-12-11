"use client";

import { createContext } from "react";
import type { LightningData } from "../types/rain.types";

export type LightningByDepartment = Readonly<
  Record<string, LightningData | null>
>;

/** RainTool lo provee; el cargador de rayos lo usa al recibir los datos. */
export const LightningSetterContext = createContext<
  ((lightning: LightningByDepartment) => void) | null
>(null);
