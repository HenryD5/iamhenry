import { CalendarDays, History, Thermometer, Umbrella } from "lucide-react";
import type { ReactNode } from "react";
import { HOURS_IN_FORECAST, TODAY_DAILY_INDEX } from "../content/departments";
import messages from "../locales/es.json";
import type { PointForecast } from "../types/rain.types";
import {
  getHottestDaySummary,
  getNextRainIndex,
  getPastWeekSummary,
  getWeekAheadSummary,
} from "../utils/forecast-summary";
import {
  formatDay,
  formatHour,
  formatMessage,
  formatMillimeters,
  isSameZonedDay,
} from "../utils/format";

interface RainSummaryCardsProps {
  status: "loading" | "ready" | "error";
  forecast: PointForecast | null;
  /** false con el respaldo de MET Norway, que no trae la semana pasada. */
  hasPastDays: boolean;
}

interface CardContent {
  value: string;
  detail: string;
}

function buildCards(
  forecast: PointForecast,
  hasPastDays: boolean,
): readonly CardContent[] {
  const { cards } = messages;
  const offset = forecast.utc_offset_seconds;
  const hourly = forecast.hourly;

  const nextIndex = getNextRainIndex(
    hourly.precipitation_probability.slice(0, HOURS_IN_FORECAST),
  );
  let next: CardContent = {
    value: cards.next.none,
    detail: cards.next.noneDetail,
  };
  if (nextIndex >= 0) {
    const time = hourly.time[nextIndex] ?? 0;
    const hour = formatHour(time, offset);
    const isToday = isSameZonedDay(time, hourly.time[0] ?? time, offset);
    next = {
      value:
        nextIndex === 0
          ? cards.next.now
          : formatMessage(isToday ? cards.next.today : cards.next.tomorrow, {
              hour,
            }),
      detail: formatMessage(cards.next.detail, {
        probability: hourly.precipitation_probability[nextIndex] ?? 0,
      }),
    };
  }

  const past = getPastWeekSummary(forecast);
  const pastCard: CardContent = !hasPastDays
    ? { value: cards.loading, detail: cards.past.unavailable }
    : {
        value: formatMillimeters(past.total),
        detail:
          past.wetDays > 0
            ? formatMessage(cards.past.detail, {
                days: past.wetDays,
                day: formatDay(
                  forecast.daily.time[past.wettestIndex] ?? 0,
                  offset,
                  true,
                ),
              })
            : cards.past.dry,
      };

  const week = getWeekAheadSummary(forecast);
  const weekCard: CardContent = {
    value: formatMillimeters(week.total),
    detail: !hasPastDays
      ? cards.week.noComparison
      : week.comparison === "similar"
        ? cards.week.similar
        : formatMessage(cards.week[week.comparison], {
            difference: formatMillimeters(week.difference),
          }),
  };

  const hottest = getHottestDaySummary(forecast);
  const hotCard: CardContent = {
    value: `${Math.round(hottest.temperature)}°`,
    detail:
      hottest.daysFromToday === 0
        ? cards.hot.today
        : formatDay(
            forecast.daily.time[TODAY_DAILY_INDEX + hottest.daysFromToday] ?? 0,
            offset,
            true,
          ),
  };

  return [next, pastCard, weekCard, hotCard];
}

export function RainSummaryCards({
  status,
  forecast,
  hasPastDays,
}: RainSummaryCardsProps) {
  const { cards } = messages;
  const content = forecast ? buildCards(forecast, hasPastDays) : null;
  const fallback: CardContent = {
    value: status === "error" ? cards.error : cards.loading,
    detail: "",
  };
  const definitions: readonly {
    id: string;
    label: string;
    icon: ReactNode;
  }[] = [
    {
      id: "next",
      label: cards.next.label,
      icon: <Umbrella className="size-5" aria-hidden="true" />,
    },
    {
      id: "past",
      label: cards.past.label,
      icon: <History className="size-5" aria-hidden="true" />,
    },
    {
      id: "week",
      label: cards.week.label,
      icon: <CalendarDays className="size-5" aria-hidden="true" />,
    },
    {
      id: "hot",
      label: cards.hot.label,
      icon: <Thermometer className="size-5" aria-hidden="true" />,
    },
  ];

  return (
    <section
      className="mt-5 grid grid-cols-4 gap-[.8rem] max-lg:grid-cols-2"
      aria-label={cards.label}
    >
      {definitions.map((definition, index) => {
        const card = content?.[index] ?? fallback;
        return (
          <div
            className="border-line bg-surface-raised flex flex-col gap-[.3rem] rounded-md border px-[1.2rem] py-[1.1rem]"
            key={definition.id}
          >
            <span className="text-caption text-fg-muted flex items-center gap-2">
              <span className="bg-primary-100 text-primary-500 grid size-9 place-items-center rounded-sm">
                {definition.icon}
              </span>
              {definition.label}
            </span>
            <strong className="font-secondary text-h4 mt-[.3rem] leading-[1.15] tracking-[-.03em]">
              {card.value}
            </strong>
            <span className="text-caption text-fg-muted min-h-[1.4em]">
              {card.detail}
            </span>
          </div>
        );
      })}
    </section>
  );
}
