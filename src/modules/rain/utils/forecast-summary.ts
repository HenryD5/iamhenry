import { HOURS_ON_MAP, TODAY_DAILY_INDEX } from "../content/departments";
import { getRainLevel } from "./rain-level";
import type { PointForecast } from "../types/rain.types";

const LIKELY_RAIN_PROBABILITY = 50;
const MAYBE_RAIN_PROBABILITY = 20;
const SIMILAR_WEEK_DIFF_MM = 2;

export type NowSummary =
  | { kind: "raining" }
  | { kind: "rainSoon"; nextIndex: number; probability: number }
  | { kind: "mayRain"; maxProbability: number }
  | { kind: "dry" }
  | { kind: "hourWet"; probability: number }
  | { kind: "hourDry"; probability: number };

export function getNextRainIndex(probabilities: readonly number[]): number {
  return probabilities.findIndex((value) => value >= LIKELY_RAIN_PROBABILITY);
}

export function getNowSummary(
  forecast: PointForecast,
  hourIndex: number,
): NowSummary {
  const probabilities = forecast.hourly.precipitation_probability.slice(
    0,
    HOURS_ON_MAP,
  );
  const selected = probabilities[hourIndex] ?? 0;
  if (hourIndex > 0) {
    return getRainLevel(selected) >= 2
      ? { kind: "hourWet", probability: selected }
      : { kind: "hourDry", probability: selected };
  }
  if (forecast.current.precipitation > 0) return { kind: "raining" };
  const nextIndex = getNextRainIndex(probabilities);
  if (nextIndex >= 0) {
    return {
      kind: "rainSoon",
      nextIndex,
      probability: probabilities[nextIndex] ?? 0,
    };
  }
  const maxProbability = Math.max(0, ...probabilities);
  return maxProbability >= MAYBE_RAIN_PROBABILITY
    ? { kind: "mayRain", maxProbability }
    : { kind: "dry" };
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

export interface PastWeekSummary {
  total: number;
  wetDays: number;
  wettestIndex: number;
}

export function getPastWeekSummary(forecast: PointForecast): PastWeekSummary {
  const past = forecast.daily.precipitation_sum.slice(0, TODAY_DAILY_INDEX);
  return {
    total: sum(past),
    wetDays: past.filter((value) => value >= 1).length,
    wettestIndex: past.indexOf(Math.max(0, ...past)),
  };
}

export type WeekComparison = "similar" | "more" | "less";

export interface WeekAheadSummary {
  total: number;
  comparison: WeekComparison;
  difference: number;
}

export function getWeekAheadSummary(forecast: PointForecast): WeekAheadSummary {
  const rain = forecast.daily.precipitation_sum;
  const past = sum(rain.slice(0, TODAY_DAILY_INDEX));
  const ahead = sum(rain.slice(TODAY_DAILY_INDEX));
  const difference = ahead - past;
  const comparison: WeekComparison =
    Math.abs(difference) < SIMILAR_WEEK_DIFF_MM
      ? "similar"
      : difference > 0
        ? "more"
        : "less";
  return { total: ahead, comparison, difference: Math.abs(difference) };
}

export interface HottestDaySummary {
  temperature: number;
  /** 0 = hoy. */
  daysFromToday: number;
}

export function getHottestDaySummary(
  forecast: PointForecast,
): HottestDaySummary {
  const maxima = forecast.daily.temperature_2m_max.slice(TODAY_DAILY_INDEX);
  const peak = Math.max(...maxima);
  return {
    temperature: peak,
    daysFromToday: Math.max(0, maxima.indexOf(peak)),
  };
}
