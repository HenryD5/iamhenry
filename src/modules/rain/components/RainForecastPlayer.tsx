"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { HOURS_ON_MAP } from "../content/departments";
import {
  FORECAST_FRAME_MS,
  FORECAST_LAST_FRAME_HOLD_MS,
} from "../content/map-style";
import messages from "../locales/es.json";
import type { PointForecast } from "../types/rain.types";
import { formatHour, formatMessage } from "../utils/format";

interface RainForecastPlayerProps {
  forecast: PointForecast | null;
  hourIndex: number;
  onChangeHour: (hourIndex: number) => void;
  /** Arranca reproduciendo (al entrar en Pronóstico sin movimiento reducido). */
  shouldAutoPlay: boolean;
}

const LAST_HOUR_INDEX = HOURS_ON_MAP - 1;

// Barra para avanzar el pronóstico hora por hora sobre el mapa.
export function RainForecastPlayer({
  forecast,
  hourIndex,
  onChangeHour,
  shouldAutoPlay,
}: RainForecastPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(shouldAutoPlay);

  useEffect(() => {
    if (!isPlaying) return;
    const isLast = hourIndex >= LAST_HOUR_INDEX;
    const timeout = window.setTimeout(
      () => onChangeHour(isLast ? 0 : hourIndex + 1),
      isLast ? FORECAST_LAST_FRAME_HOLD_MS : FORECAST_FRAME_MS,
    );
    return () => window.clearTimeout(timeout);
  }, [isPlaying, hourIndex, onChangeHour]);

  function getHourLabel(): string {
    if (hourIndex === 0) return messages.map.forecastNow;
    const time = forecast?.hourly.time[hourIndex];
    if (time === undefined || !forecast) {
      return formatMessage(messages.map.forecastInHours, { hours: hourIndex });
    }
    return formatMessage(messages.map.forecastHour, {
      time: formatHour(time, forecast.utc_offset_seconds),
      hours: hourIndex,
    });
  }

  return (
    <>
      <button
        type="button"
        className="text-fg hover:text-fg hover:bg-primary-100 inline-flex size-6 min-h-0 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0"
        aria-label={
          isPlaying
            ? messages.map.forecastPauseLabel
            : messages.map.forecastPlayLabel
        }
        onClick={() => setIsPlaying((wasPlaying) => !wasPlaying)}
      >
        {isPlaying ? (
          <Pause className="size-3.5" aria-hidden="true" />
        ) : (
          <Play className="size-3.5" aria-hidden="true" />
        )}
      </button>
      <input
        type="range"
        className="accent-primary-500 h-6 min-h-0 w-36 grow cursor-pointer"
        min={0}
        max={LAST_HOUR_INDEX}
        step={1}
        value={hourIndex}
        aria-label={messages.map.forecastHourLabel}
        aria-valuetext={getHourLabel()}
        onChange={(event) => onChangeHour(Number(event.target.value))}
      />
      <span className="min-w-[7.5rem] font-semibold">{getHourLabel()}</span>
    </>
  );
}
