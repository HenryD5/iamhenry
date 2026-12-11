"use client";

import { useEffect, useState } from "react";
import { REFRESH_INTERVAL_MS } from "../content/departments";
import { fetchFallbackPointForecast } from "../services/fallback-forecast";
import { fetchPointForecast } from "../services/open-meteo";
import type { PointForecast } from "../types/rain.types";
import { isQuotaExceededError } from "../utils/fetch-failure";

export type ForecastSource = "open-meteo" | "met-norway";

interface PointForecastState {
  key: string;
  forecast: PointForecast | null;
  source: ForecastSource;
  syncedAt: number | null;
  hasError: boolean;
  isQuotaExceeded: boolean;
}

export interface PointForecastResult {
  status: "loading" | "ready" | "error";
  forecast: PointForecast | null;
  /** Quién dio el pronóstico: Open-Meteo o el respaldo de MET Norway. */
  source: ForecastSource;
  syncedAt: number | null;
  /** Open-Meteo respondió 429: se agotó la cuota diaria gratis. */
  isQuotaExceeded: boolean;
}

export function usePointForecast(
  lat: number,
  lon: number,
): PointForecastResult {
  const key = `${lat.toFixed(4)},${lon.toFixed(4)}`;
  const [state, setState] = useState<PointForecastState | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFallback(isQuotaExceeded: boolean) {
      try {
        const forecast = await fetchFallbackPointForecast(
          lat,
          lon,
          controller.signal,
        );
        setState({
          key,
          forecast,
          source: "met-norway",
          syncedAt: Date.now(),
          hasError: false,
          isQuotaExceeded,
        });
      } catch {
        if (controller.signal.aborted) return;
        setState((previous) =>
          previous?.key === key && previous.forecast
            ? previous
            : {
                key,
                forecast: null,
                source: "open-meteo",
                syncedAt: null,
                hasError: true,
                isQuotaExceeded,
              },
        );
      }
    }

    async function load() {
      try {
        const forecast = await fetchPointForecast(lat, lon, controller.signal);
        setState({
          key,
          forecast,
          source: "open-meteo",
          syncedAt: Date.now(),
          hasError: false,
          isQuotaExceeded: false,
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        await loadFallback(isQuotaExceededError(error));
      }
    }

    void load();
    const intervalId = setInterval(() => void load(), REFRESH_INTERVAL_MS);
    return () => {
      controller.abort();
      clearInterval(intervalId);
    };
  }, [key, lat, lon]);

  if (!state || state.key !== key) {
    return {
      status: "loading",
      forecast: null,
      source: "open-meteo",
      syncedAt: null,
      isQuotaExceeded: false,
    };
  }
  return {
    status: state.hasError ? "error" : "ready",
    forecast: state.forecast,
    source: state.source,
    syncedAt: state.syncedAt,
    isQuotaExceeded: state.isQuotaExceeded,
  };
}
