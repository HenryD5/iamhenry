import { Droplet } from "lucide-react";
import { TODAY_DAILY_INDEX } from "../content/departments";
import messages from "../locales/es.json";
import type { PointForecast } from "../types/rain.types";
import {
  formatDay,
  formatHour,
  formatMillimeters,
  formatShortWeekday,
  isMidnight,
} from "../utils/format";
import { getSky } from "../utils/weather-code";
import { RainWeatherIcon } from "./RainWeatherIcon";
import { UiTabs, type UiTabItem } from "@/shared/components/ui/UiTabs";

export type ForecastView = "hours" | "days";

interface RainForecastTabsProps {
  status: "loading" | "ready" | "error";
  forecast: PointForecast | null;
  view: ForecastView;
  onViewChange: (view: ForecastView) => void;
  /** Respaldo de MET Norway: probabilidad estimada y sin semana pasada. */
  isFallback: boolean;
}

const COLUMN_CLASS =
  "flex flex-col items-center gap-[.3rem] rounded-sm px-0 py-[.4rem] text-center";
const METER_CLASS =
  "bg-neutral-100 flex h-[5.5rem] w-3/5 items-end overflow-hidden rounded-[.4rem]";
const SCROLLER_CLASS =
  "grid auto-cols-[minmax(3.6rem,1fr)] grid-flow-col gap-1 overflow-x-auto pb-[.4rem]";

function HoursColumns({
  forecast,
  isFallback,
}: {
  forecast: PointForecast;
  isFallback: boolean;
}) {
  const { hourly, utc_offset_seconds: offset } = forecast;
  return (
    <>
      <div className={SCROLLER_CLASS}>
        {hourly.time.map((time, index) => {
          const probability = hourly.precipitation_probability[index] ?? 0;
          const sky = getSky(
            hourly.weather_code[index] ?? 3,
            (hourly.is_day[index] ?? 1) === 1,
          );
          const label =
            index === 0
              ? messages.now.now
              : isMidnight(time, offset)
                ? `${formatShortWeekday(time, offset)} ${formatHour(time, offset)}`
                : formatHour(time, offset);
          return (
            <div
              className={`${COLUMN_CLASS} ${index === 0 ? "bg-primary-100" : ""}`}
              key={time}
            >
              <span className="text-fg-muted text-[.8rem] whitespace-nowrap capitalize">
                {label}
              </span>
              <RainWeatherIcon name={sky.icon} className="size-[1.6rem]" />
              <span className="text-caption font-bold whitespace-nowrap">
                {Math.round(hourly.temperature_2m[index] ?? 0)}°
              </span>
              <span className={METER_CLASS} title={`${probability} %`}>
                <i
                  className="bg-primary-500 block w-full rounded-t-[.4rem]"
                  style={{ height: `${probability}%` }}
                />
              </span>
              <span className="text-[.8rem] whitespace-nowrap tabular-nums">
                {probability} %
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-caption text-fg-muted mt-[.6rem] mb-0 flex items-center gap-[.4rem]">
        <Droplet className="text-primary-500 size-4" aria-hidden="true" />
        {isFallback
          ? messages.forecast.hoursLegendEstimated
          : messages.forecast.hoursLegend}
      </p>
    </>
  );
}

function DaysColumns({
  forecast,
  isFallback,
}: {
  forecast: PointForecast;
  isFallback: boolean;
}) {
  const { daily, utc_offset_seconds: offset } = forecast;
  const top = Math.max(5, ...daily.precipitation_sum);
  return (
    <>
      <div className={SCROLLER_CLASS}>
        {daily.time.map((time, index) => {
          const isPast = index < TODAY_DAILY_INDEX;
          if (isPast && isFallback) return null;
          const isToday = index === TODAY_DAILY_INDEX;
          const rain = daily.precipitation_sum[index] ?? 0;
          const sky = getSky(daily.weather_code[index] ?? 3);
          return (
            <div
              className={`${COLUMN_CLASS} ${isPast ? "opacity-60" : ""} ${isToday ? "bg-primary-100" : ""}`}
              key={time}
            >
              <span className="text-fg-muted text-[.8rem] whitespace-nowrap capitalize">
                {isToday ? messages.forecast.today : formatDay(time, offset)}
              </span>
              <RainWeatherIcon name={sky.icon} className="size-[1.6rem]" />
              <span className="text-caption font-bold whitespace-nowrap">
                {Math.round(daily.temperature_2m_max[index] ?? 0)}°{" "}
                <small className="text-fg-muted font-normal">
                  {Math.round(daily.temperature_2m_min[index] ?? 0)}°
                </small>
              </span>
              <span className={METER_CLASS}>
                <i
                  className={`block w-full rounded-t-[.4rem] ${isPast ? "bg-neutral-500" : "bg-primary-500"}`}
                  style={{ height: `${(rain / top) * 100}%` }}
                />
              </span>
              <span className="text-[.8rem] whitespace-nowrap tabular-nums">
                {formatMillimeters(rain)}
              </span>
            </div>
          );
        })}
      </div>
      <div className="text-caption text-fg-muted mt-[.6rem] flex flex-wrap gap-x-5 gap-y-1">
        {isFallback ? null : (
          <span className="inline-flex items-center gap-[.4rem]">
            <i className="size-[.8rem] rounded-[.2rem] bg-neutral-500" />
            {messages.forecast.daysLegendPast}
          </span>
        )}
        <span className="inline-flex items-center gap-[.4rem]">
          <i className="bg-primary-500 size-[.8rem] rounded-[.2rem]" />
          {messages.forecast.daysLegendFuture}
        </span>
      </div>
    </>
  );
}

export function RainForecastTabs({
  status,
  forecast,
  view,
  onViewChange,
  isFallback,
}: RainForecastTabsProps) {
  const placeholder = (
    <p className="text-body-sm text-fg-muted m-0 py-6">
      {status === "error" ? messages.forecast.error : messages.forecast.loading}
    </p>
  );
  const items: readonly UiTabItem[] = [
    {
      value: "hours",
      label: messages.forecast.hours,
      content: forecast ? (
        <HoursColumns forecast={forecast} isFallback={isFallback} />
      ) : (
        placeholder
      ),
      contentClassName: "min-w-0",
    },
    {
      value: "days",
      label: messages.forecast.days,
      content: forecast ? (
        <DaysColumns forecast={forecast} isFallback={isFallback} />
      ) : (
        placeholder
      ),
      contentClassName: "min-w-0",
    },
  ];

  return (
    <section
      className="border-line bg-surface-raised mt-5 rounded-md border p-5"
      aria-labelledby="rain-forecast-title"
    >
      <h2 className="text-h5 mb-4 tracking-[-.02em]" id="rain-forecast-title">
        {messages.forecast.title}
      </h2>
      <UiTabs
        items={items}
        className="grid min-w-0 grid-cols-[minmax(0,1fr)]"
        value={view}
        ariaLabel={messages.forecast.tabsLabel}
        onValueChange={(next) =>
          onViewChange(next === "days" ? "days" : "hours")
        }
      />
    </section>
  );
}
