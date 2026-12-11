import { Droplet } from "lucide-react";
import { HOURS_ON_MAP } from "../content/departments";
import messages from "../locales/es.json";
import type { PointForecast } from "../types/rain.types";
import { formatHour } from "../utils/format";
import { getRainLevel } from "../utils/rain-level";
import { getSky } from "../utils/weather-code";
import { RainWeatherIcon } from "./RainWeatherIcon";

interface RainTimelineProps {
  forecast: PointForecast | null;
  hourIndex: number;
  onSelectHour: (hourIndex: number) => void;
}

export function RainTimeline({
  forecast,
  hourIndex,
  onSelectHour,
}: RainTimelineProps) {
  if (!forecast) {
    return (
      <div
        className="border-line h-[7.4rem] border-t"
        role="group"
        aria-label={messages.timeline.label}
      />
    );
  }
  const { hourly, utc_offset_seconds: offset } = forecast;
  return (
    <div
      className="border-line grid snap-x snap-mandatory auto-cols-[minmax(4.4rem,1fr)] grid-flow-col overflow-x-auto border-t"
      role="group"
      aria-label={messages.timeline.label}
    >
      {hourly.time.slice(0, HOURS_ON_MAP).map((time, index) => {
        const probability = hourly.precipitation_probability[index] ?? 0;
        const isWet = getRainLevel(probability) >= 2;
        const isSelected = index === hourIndex;
        const sky = getSky(
          hourly.weather_code[index] ?? 3,
          (hourly.is_day[index] ?? 1) === 1,
        );
        return (
          <button
            key={time}
            className={`text-fg font-primary hover:text-fg hover:bg-primary-100/60 flex h-auto min-h-11 snap-start flex-col items-center gap-1 rounded-none border-0 border-e border-neutral-200 px-[.2rem] py-3 leading-normal font-normal whitespace-normal last:border-e-0 hover:border-neutral-200 ${isSelected ? "bg-primary-100 shadow-[inset_0_-3px_0_var(--primary-500)]" : "bg-transparent"}`}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelectHour(index)}
          >
            <span className="text-caption text-fg-muted whitespace-nowrap">
              {index === 0 ? messages.now.now : formatHour(time, offset)}
            </span>
            <RainWeatherIcon
              name={sky.icon}
              className={`size-7 ${isWet ? "text-primary-500" : ""}`}
            />
            <span className="text-body-sm font-bold">
              {Math.round(hourly.temperature_2m[index] ?? 0)}°
            </span>
            <span
              className={`inline-flex items-center gap-[.15rem] text-[.8rem] whitespace-nowrap ${isWet ? "text-primary-500 font-bold" : "text-fg-muted"}`}
            >
              <Droplet className="size-[.85rem]" aria-hidden="true" />
              {probability} %
            </span>
          </button>
        );
      })}
    </div>
  );
}
