import { Thermometer, SunMedium, Wind } from "lucide-react";
import messages from "../locales/es.json";
import type { PointForecast } from "../types/rain.types";
import { getNowSummary, type NowSummary } from "../utils/forecast-summary";
import { formatHour, formatMessage } from "../utils/format";
import { getSky, getUvWord, getWindWord } from "../utils/weather-code";
import { RainWeatherIcon } from "./RainWeatherIcon";

interface RainNowPanelProps {
  status: "loading" | "ready" | "error";
  forecast: PointForecast | null;
  hourIndex: number;
  placeName: string;
}

function describeSummary(
  summary: NowSummary,
  skyLabel: string,
  forecast: PointForecast,
): { headline: string; detail: string } {
  const { now } = messages;
  switch (summary.kind) {
    case "raining":
      return { headline: now.raining, detail: now.rainingDetail };
    case "rainSoon":
      return {
        headline: formatMessage(now.rainSoon, {
          hour: formatHour(
            forecast.hourly.time[summary.nextIndex] ?? 0,
            forecast.utc_offset_seconds,
          ),
        }),
        detail: formatMessage(now.rainSoonDetail, {
          probability: summary.probability,
        }),
      };
    case "mayRain":
      return {
        headline: formatMessage(now.mayRain, { sky: skyLabel }),
        detail: formatMessage(now.mayRainDetail, {
          probability: summary.maxProbability,
        }),
      };
    case "dry":
      return {
        headline: formatMessage(now.dry, { sky: skyLabel }),
        detail: now.dryDetail,
      };
    case "hourWet":
      return {
        headline: formatMessage(now.hourHeadline, {
          sky: skyLabel,
          probability: summary.probability,
        }),
        detail: now.hourWetDetail,
      };
    case "hourDry":
      return {
        headline: formatMessage(now.hourHeadline, {
          sky: skyLabel,
          probability: summary.probability,
        }),
        detail: now.hourDryDetail,
      };
  }
}

export function RainNowPanel({
  status,
  forecast,
  hourIndex,
  placeName,
}: RainNowPanelProps) {
  const { now } = messages;
  const hourly = forecast?.hourly;
  const sky = getSky(
    hourly?.weather_code[hourIndex] ?? 3,
    (hourly?.is_day[hourIndex] ?? 1) === 1,
  );
  const skyLabel = messages.sky[sky.key];
  let temperature = "--°";
  let when = now.loadingWhen;
  let headline: string = status === "error" ? now.errorTitle : now.loading;
  let detail: string = status === "error" ? now.errorDetail : "";
  let feelsLike = "–";
  let wind = "–";
  let uv = "–";

  if (forecast && hourly) {
    const description = describeSummary(
      getNowSummary(forecast, hourIndex),
      skyLabel,
      forecast,
    );
    headline = description.headline;
    detail = description.detail;
    temperature = `${Math.round(hourly.temperature_2m[hourIndex] ?? 0)}°`;
    when = formatMessage(now.whenAndPlace, {
      when:
        hourIndex === 0
          ? now.now
          : formatMessage(now.atHour, {
              hour: formatHour(
                hourly.time[hourIndex] ?? 0,
                forecast.utc_offset_seconds,
              ),
            }),
      place: placeName,
    });
    feelsLike = formatMessage(now.feelsLike, {
      temperature: Math.round(hourly.apparent_temperature[hourIndex] ?? 0),
    });
    wind = formatMessage(now.wind, {
      word: messages.wind[getWindWord(hourly.wind_speed_10m[hourIndex] ?? 0)],
    });
    uv = formatMessage(now.uv, {
      word: messages.uv[getUvWord(hourly.uv_index[hourIndex] ?? 0)],
    });
  }

  return (
    <div
      className="bg-secondary-500 md:bg-secondary-500/90 z-10 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-[.4rem] px-[1.2rem] py-[1.1rem] text-neutral-50 md:absolute md:top-4 md:left-4 md:w-[min(22rem,calc(100%-2rem))] md:rounded-md md:backdrop-blur-[var(--surface-blur)]"
      aria-live="polite"
    >
      <RainWeatherIcon name={sky.icon} className="size-[3.4rem] stroke-[1.6]" />
      <div>
        <div className="font-secondary text-h3 leading-none font-extrabold tracking-[-.04em]">
          {temperature}
        </div>
        <div className="text-caption text-neutral-400">{when}</div>
      </div>
      <h2 className="text-h5 col-span-full mt-[.4rem] tracking-[-.02em] text-balance">
        {headline}
      </h2>
      {detail ? (
        <p className="text-body-sm col-span-full m-0 text-neutral-300">
          {detail}
        </p>
      ) : null}
      <div className="text-caption col-span-full mt-2 flex flex-wrap gap-x-[.9rem] gap-y-1 text-neutral-300">
        <span className="inline-flex items-center gap-[.3rem] whitespace-nowrap">
          <Thermometer className="size-[1.1rem]" aria-hidden="true" />
          {feelsLike}
        </span>
        <span className="inline-flex items-center gap-[.3rem] whitespace-nowrap">
          <Wind className="size-[1.1rem]" aria-hidden="true" />
          {wind}
        </span>
        <span className="inline-flex items-center gap-[.3rem] whitespace-nowrap">
          <SunMedium className="size-[1.1rem]" aria-hidden="true" />
          {uv}
        </span>
      </div>
    </div>
  );
}
