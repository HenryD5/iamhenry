import type { MetNorwayResponse } from "../schemas/met-norway.schema";
import type { PointForecast } from "../types/rain.types";

interface MetForecastOptions {
  hours: number;
  pastDays: number;
  forecastDays: number;
  utcOffsetSeconds: number;
}

interface DailyValues {
  weatherCode: number;
  temperatureMax: number;
  temperatureMin: number;
  precipitationSum: number;
  precipitationProbabilityMax: number;
}

const SECONDS_PER_DAY = 24 * 60 * 60;

function removeSymbolTimeSuffix(symbolCode: string): string {
  return symbolCode.replace(/_(?:day|night|polartwilight)$/, "");
}

export function getMetWeatherCode(symbolCode: string): number {
  const normalizedCode = removeSymbolTimeSuffix(symbolCode);

  if (normalizedCode.includes("thunder")) return 95;
  if (normalizedCode.startsWith("sleet")) return 67;
  if (normalizedCode.startsWith("heavysnow")) return 75;
  if (normalizedCode.startsWith("snow")) return 73;
  if (normalizedCode.startsWith("lightsnow")) return 71;

  const weatherCodes: Readonly<Record<string, number>> = {
    clearsky: 0,
    fair: 1,
    partlycloudy: 2,
    cloudy: 3,
    fog: 45,
    lightrain: 61,
    lightrainshowers: 80,
    rain: 63,
    rainshowers: 81,
    heavyrain: 65,
    heavyrainshowers: 82,
  };

  return weatherCodes[normalizedCode] ?? 3;
}

/** Estimación por intensidad, porque MET Norway no publica probabilidad para Perú. */
export function estimateRainProbability(amountMm: number): number {
  if (amountMm < 0.1) return 0;
  if (amountMm < 0.5) return 40;
  if (amountMm < 2) return 70;
  return 90;
}

function getLocalDayStart(time: string, utcOffsetSeconds: number): number {
  const shiftedDate = new Date(Date.parse(time) + utcOffsetSeconds * 1000);
  return (
    Date.UTC(
      shiftedDate.getUTCFullYear(),
      shiftedDate.getUTCMonth(),
      shiftedDate.getUTCDate(),
    ) /
      1000 -
    utcOffsetSeconds
  );
}

function getEmptyDailyValues(): DailyValues {
  return {
    weatherCode: 3,
    temperatureMax: 0,
    temperatureMin: 0,
    precipitationSum: 0,
    precipitationProbabilityMax: 0,
  };
}

function getDailyValues(
  response: MetNorwayResponse,
  dayStart: number,
  utcOffsetSeconds: number,
): DailyValues {
  const entries = response.properties.timeseries.filter(
    (entry) => getLocalDayStart(entry.time, utcOffsetSeconds) === dayStart,
  );
  if (entries.length === 0) return getEmptyDailyValues();

  const temperatures = entries.flatMap((entry) => {
    const details = entry.data.instant.details;
    const periodDetails = entry.data.next_6_hours?.details;
    return [
      details.air_temperature,
      ...(periodDetails?.air_temperature_max === undefined
        ? []
        : [periodDetails.air_temperature_max]),
      ...(periodDetails?.air_temperature_min === undefined
        ? []
        : [periodDetails.air_temperature_min]),
    ];
  });
  const precipitationAmounts = entries.map((entry) => {
    const hourlyAmount = entry.data.next_1_hours?.details.precipitation_amount;
    if (hourlyAmount !== undefined) return hourlyAmount;
    return entry.data.next_6_hours?.details.precipitation_amount ?? 0;
  });
  const probabilityAmounts = entries.map((entry) => {
    const hourlyAmount = entry.data.next_1_hours?.details.precipitation_amount;
    if (hourlyAmount !== undefined) return hourlyAmount;
    return (entry.data.next_6_hours?.details.precipitation_amount ?? 0) / 6;
  });
  const weatherCodes = entries.map((entry) => {
    const symbolCode =
      entry.data.next_1_hours?.summary.symbol_code ??
      entry.data.next_6_hours?.summary.symbol_code;
    return symbolCode === undefined ? 3 : getMetWeatherCode(symbolCode);
  });

  return {
    weatherCode: Math.max(...weatherCodes),
    temperatureMax: Math.max(...temperatures),
    temperatureMin: Math.min(...temperatures),
    precipitationSum: precipitationAmounts.reduce(
      (total, amount) => total + amount,
      0,
    ),
    precipitationProbabilityMax: estimateRainProbability(
      Math.max(...probabilityAmounts),
    ),
  };
}

export function toPointForecastFromMet(
  response: MetNorwayResponse,
  { hours, pastDays, forecastDays, utcOffsetSeconds }: MetForecastOptions,
): PointForecast {
  const hourlyEntries = response.properties.timeseries
    .filter((entry) => entry.data.next_1_hours !== undefined)
    .slice(0, hours);
  const precipitation = hourlyEntries.map(
    (entry) => entry.data.next_1_hours?.details.precipitation_amount ?? 0,
  );
  const firstTime = response.properties.timeseries[0]?.time;
  const todayStart =
    firstTime === undefined ? 0 : getLocalDayStart(firstTime, utcOffsetSeconds);
  const dailyTime = Array.from(
    { length: pastDays + forecastDays },
    (value, index) => todayStart + (index - pastDays) * SECONDS_PER_DAY,
  );
  const dailyValues = dailyTime.map((dayStart, index) =>
    index < pastDays
      ? getEmptyDailyValues()
      : getDailyValues(response, dayStart, utcOffsetSeconds),
  );

  return {
    utc_offset_seconds: utcOffsetSeconds,
    current: { precipitation: precipitation[0] ?? 0 },
    hourly: {
      time: hourlyEntries.map((entry) => Date.parse(entry.time) / 1000),
      temperature_2m: hourlyEntries.map(
        (entry) => entry.data.instant.details.air_temperature,
      ),
      apparent_temperature: hourlyEntries.map(
        (entry) =>
          entry.data.instant.details.apparent_air_temperature ??
          entry.data.instant.details.air_temperature,
      ),
      weather_code: hourlyEntries.map((entry) =>
        getMetWeatherCode(entry.data.next_1_hours?.summary.symbol_code ?? ""),
      ),
      precipitation_probability: precipitation.map(estimateRainProbability),
      precipitation,
      is_day: hourlyEntries.map((entry) =>
        entry.data.next_1_hours?.summary.symbol_code.endsWith("_night") ? 0 : 1,
      ),
      wind_speed_10m: hourlyEntries.map(
        (entry) => entry.data.instant.details.wind_speed * 3.6,
      ),
      uv_index: hourlyEntries.map(
        (entry) => entry.data.instant.details.ultraviolet_index_clear_sky ?? 0,
      ),
    },
    daily: {
      time: dailyTime,
      weather_code: dailyValues.map((values) => values.weatherCode),
      temperature_2m_max: dailyValues.map((values) => values.temperatureMax),
      temperature_2m_min: dailyValues.map((values) => values.temperatureMin),
      precipitation_sum: dailyValues.map((values) => values.precipitationSum),
      precipitation_probability_max: dailyValues.map(
        (values) => values.precipitationProbabilityMax,
      ),
    },
  };
}
