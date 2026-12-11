import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  type LucideIcon,
} from "lucide-react";
import type { WeatherIconName } from "../types/rain.types";

const ICONS: Record<WeatherIconName, LucideIcon> = {
  Sun,
  Moon,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
  CloudSnow,
};

interface RainWeatherIconProps {
  name: WeatherIconName;
  className?: string;
}

export function RainWeatherIcon({ name, className }: RainWeatherIconProps) {
  const Icon = ICONS[name];
  return <Icon className={className} aria-hidden="true" />;
}
