import { RAIN_LEVEL_THRESHOLDS } from "../content/rain-levels";
import type { RainLevel } from "../types/rain.types";

export function getRainLevel(probability: number): RainLevel {
  if (probability >= RAIN_LEVEL_THRESHOLDS[2]) return 3;
  if (probability >= RAIN_LEVEL_THRESHOLDS[1]) return 2;
  if (probability >= RAIN_LEVEL_THRESHOLDS[0]) return 1;
  return 0;
}
