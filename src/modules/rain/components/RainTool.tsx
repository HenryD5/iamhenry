"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Clock, Pause, Play, Satellite, Zap } from "lucide-react";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_DEPARTMENT,
  ENABLED_DEPARTMENTS,
  REFRESH_INTERVAL_MS,
} from "../content/departments";
import {
  RAIN_LEVEL_KEYS,
  RAIN_LEVEL_SWATCH_CLASS,
} from "../content/rain-levels";
import { useDeviceLocation } from "../hooks/use-device-location";
import { usePointForecast } from "../hooks/use-point-forecast";
import messages from "../locales/es.json";
import type {
  SenamhiAlert,
  RainLevel,
  SelectedPoint,
} from "../types/rain.types";
import {
  formatClockTime,
  formatMessage,
  formatQuotaResetTime,
} from "../utils/format";
import { findNearestProvince, isInsideBounds } from "../utils/geo";
import { RainForecastPlayer } from "./RainForecastPlayer";
import { RainForecastTabs, type ForecastView } from "./RainForecastTabs";
import {
  LightningSetterContext,
  type LightningByDepartment,
} from "./lightning-context";
import {
  MapDataSetterContext,
  type MapDataByDepartment,
} from "./map-data-context";
import { RainLiveStatus } from "./RainLiveStatus";
import type { MapMode } from "./RainMap";
import { RainNowPanel } from "./RainNowPanel";
import { RainOfficialAlerts } from "./RainOfficialAlerts";
import { RainPicker } from "./RainPicker";
import { RainSummaryCards } from "./RainSummaryCards";
import { RainTimeline } from "./RainTimeline";

const RainMap = dynamic(
  () => import("./RainMap").then((module) => module.RainMap),
  {
    ssr: false,
    loading: () => <div className="absolute inset-0 bg-neutral-200" />,
  },
);

interface RainToolProps {
  intro: ReactNode;
  alerts: Readonly<Record<string, readonly SenamhiAlert[] | null>>;
  /** Carga de rayos por streaming (componente de servidor en un Suspense). */
  lightningSlot: ReactNode;
  /** Rejillas de lluvia y nubes por streaming (servidor en un Suspense). */
  mapDataSlot: ReactNode;
}

// «Sin lluvia» no se pinta en el mapa: la leyenda solo lleva los tres colores.
const LEVELS: readonly RainLevel[] = [1, 2, 3];

// Mismos tokens que la rampa del satélite (escala convencional).
const CLOUD_LEVELS = [
  { key: "clouds", swatchClass: "bg-neutral-400" },
  { key: "rain", swatchClass: "bg-success-500" },
  { key: "heavy", swatchClass: "bg-warning-500" },
  { key: "storm", swatchClass: "bg-danger-500" },
] as const;

const MAP_BUTTON_CLASS =
  "bg-surface/90 text-caption text-fg font-primary hover:text-fg hover:bg-primary-100/90 aria-pressed:border-primary-500 aria-pressed:bg-primary-100 aria-pressed:font-semibold inline-flex h-[29px] min-h-0 items-center gap-1.5 rounded-sm border border-neutral-200 px-2.5 py-0 leading-normal font-normal shadow-[0_0_0_2px_rgb(0_0_0/0.1)] backdrop-blur-[var(--surface-blur)] hover:border-neutral-200";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

type PlayPreference = "auto" | "playing" | "paused";

function getInitialPoint(): SelectedPoint {
  const [first] = DEFAULT_DEPARTMENT.provinces;
  return {
    lat: first.lat,
    lon: first.lon,
    provinceId: first.id,
    source: "province",
  };
}

export function RainTool({
  intro,
  alerts,
  lightningSlot,
  mapDataSlot,
}: RainToolProps) {
  const router = useRouter();
  const [departmentId, setDepartmentId] = useState(DEFAULT_DEPARTMENT.id);
  const [point, setPoint] = useState<SelectedPoint>(getInitialPoint);
  const [hourIndex, setHourIndex] = useState(0);
  const [view, setView] = useState<ForecastView>("hours");
  const [hasOutsideNotice, setHasOutsideNotice] = useState(false);
  const [mapMode, setMapMode] = useState<MapMode>("now");
  // Al pulsar «Pronóstico» las horas se reproducen solas; al elegir una hora, no.
  const [shouldForecastAutoPlay, setShouldForecastAutoPlay] = useState(false);
  const [playPreference, setPlayPreference] = useState<PlayPreference>("auto");
  const [satelliteTime, setSatelliteTime] = useState<string | null>(null);
  const [satelliteAgeMinutes, setSatelliteAgeMinutes] = useState(0);
  const isReducedMotionPreferred = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
  // Con movimiento reducido la animación no arranca sola; se puede reproducir a mano.
  const isSatellitePlaying =
    playPreference === "playing" ||
    (playPreference === "auto" && !isReducedMotionPreferred);
  const [isLightningVisible, setIsLightningVisible] = useState(false);
  const [lightning, setLightning] = useState<LightningByDepartment | null>(
    null,
  );
  const [mapData, setMapData] = useState<MapDataByDepartment | null>(null);

  const department =
    ENABLED_DEPARTMENTS.find((item) => item.id === departmentId) ??
    DEFAULT_DEPARTMENT;
  const province =
    department.provinces.find((item) => item.id === point.provinceId) ??
    department.provinces[0];
  const grid = mapData?.grids[department.id] ?? null;
  const departmentLightning = lightning?.[department.id] ?? null;
  const { status, forecast, source, syncedAt, isQuotaExceeded } =
    usePointForecast(point.lat, point.lon);
  const isFallback = source === "met-norway";

  const device = useDeviceLocation({
    bounds: department.bounds,
    onLocate: (lat, lon) => {
      const nearest = findNearestProvince(department.provinces, lat, lon);
      setHasOutsideNotice(false);
      setPoint({
        lat,
        lon,
        provinceId: nearest?.id ?? province.id,
        source: "device",
      });
    },
  });

  useEffect(() => {
    const intervalId = setInterval(() => router.refresh(), REFRESH_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [router]);

  function handleProvinceChange(provinceId: string) {
    const next = department.provinces.find((item) => item.id === provinceId);
    if (!next) return;
    device.stop();
    setHasOutsideNotice(false);
    setPoint({
      lat: next.lat,
      lon: next.lon,
      provinceId: next.id,
      source: "province",
    });
  }

  function handleDepartmentChange(nextId: string) {
    const next = ENABLED_DEPARTMENTS.find((item) => item.id === nextId);
    if (!next) return;
    const [first] = next.provinces;
    device.stop();
    setHasOutsideNotice(false);
    setDepartmentId(next.id);
    setHourIndex(0);
    setPoint({
      lat: first.lat,
      lon: first.lon,
      provinceId: first.id,
      source: "province",
    });
  }

  function handleMapSelect(lat: number, lon: number) {
    if (!isInsideBounds(department.bounds, lat, lon)) {
      setHasOutsideNotice(true);
      return;
    }
    device.stop();
    setHasOutsideNotice(false);
    const nearest = findNearestProvince(department.provinces, lat, lon);
    setPoint({
      lat,
      lon,
      provinceId: nearest?.id ?? province.id,
      source: "map",
    });
  }

  function getPlaceName(): string {
    if (point.source === "device") return messages.now.yourLocation;
    if (point.source === "map") {
      return formatMessage(messages.now.nearPlace, { province: province.name });
    }
    return province.name;
  }

  function getSatelliteCaption(): string {
    if (!satelliteTime) return messages.map.satelliteLoading;
    return formatMessage(messages.map.satelliteTime, {
      time: formatClockTime(satelliteTime),
      minutes: String(satelliteAgeMinutes),
    });
  }

  function handleSatelliteFrame(iso: string | null) {
    setSatelliteTime(iso);
    if (!iso) return;
    setSatelliteAgeMinutes(
      Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000)),
    );
  }

  function handleSelectHour(index: number) {
    setHourIndex(index);
    setShouldForecastAutoPlay(false);
    setMapMode("forecast");
  }

  function getLightningSummary(): string {
    if (!lightning) return messages.map.lightningLoading;
    if (!departmentLightning) return messages.map.lightningError;
    const time = formatClockTime(
      new Date(departmentLightning.windowEnd).toISOString(),
    );
    const count = departmentLightning.strikes.length;
    if (count === 0) return formatMessage(messages.map.lightningNone, { time });
    return formatMessage(
      count === 1 ? messages.map.lightningOne : messages.map.lightningMany,
      { count: String(count), time },
    );
  }

  function getPickerMessage(): string {
    const values = { department: department.name };
    if (hasOutsideNotice) {
      return formatMessage(messages.messages.onlyCovers, values);
    }
    switch (device.status) {
      case "requesting":
        return messages.messages.requesting;
      case "tracking":
        return messages.messages.tracking;
      case "denied":
        return messages.messages.denied;
      case "unavailable":
        return messages.messages.unavailable;
      case "failed":
        return messages.messages.failed;
      case "outside":
        return formatMessage(messages.messages.outsideDepartment, values);
      case "idle":
        return !mapData || grid ? "" : messages.messages.gridError;
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4 pt-10 pb-4 max-md:pt-8">
        {intro}
        <RainLiveStatus syncedAt={syncedAt} />
      </div>
      <LightningSetterContext value={setLightning}>
        {lightningSlot}
      </LightningSetterContext>
      <MapDataSetterContext value={setMapData}>
        {mapDataSlot}
      </MapDataSetterContext>
      <RainPicker
        department={department}
        provinceId={province.id}
        message={getPickerMessage()}
        onDepartmentChange={handleDepartmentChange}
        onProvinceChange={handleProvinceChange}
        onLocateRequest={device.start}
      />
      {isQuotaExceeded || isFallback ? (
        <p
          className="border-warning-500 bg-surface-raised text-caption mt-1 mb-0 rounded-md border px-[1rem] py-[.7rem]"
          role="status"
        >
          {formatMessage(
            isFallback
              ? messages.now.fallbackNotice
              : messages.now.quotaExceeded,
            {
              time: formatQuotaResetTime(new Date()),
            },
          )}
        </p>
      ) : null}
      <section
        className="border-line bg-surface-raised shadow-soft mt-1 overflow-hidden rounded-lg border max-md:rounded-md"
        aria-label={messages.map.section}
      >
        <div className="flex flex-col md:relative">
          <div className="relative isolate h-[min(68vh,44rem)] min-h-[26rem] max-md:h-[58vh]">
            <RainMap
              bounds={department.bounds}
              outline={department.outline}
              grid={grid}
              cloudGrid={mapData?.cloudGrids[department.id] ?? null}
              hourIndex={hourIndex}
              point={point}
              mode={mapMode}
              isSatellitePlaying={isSatellitePlaying}
              lightning={departmentLightning}
              isLightningVisible={isLightningVisible}
              onSatelliteFrame={handleSatelliteFrame}
              onSelectPoint={handleMapSelect}
            />
            <div className="absolute top-2.5 right-12 z-[1000] flex flex-wrap justify-end gap-2">
              <div
                className="flex"
                role="group"
                aria-label={messages.map.modeLabel}
              >
                <button
                  type="button"
                  className={`${MAP_BUTTON_CLASS} rounded-e-none`}
                  aria-pressed={mapMode === "now"}
                  onClick={() => setMapMode("now")}
                >
                  <Satellite className="size-4" aria-hidden="true" />
                  {messages.map.modeNow}
                </button>
                <button
                  type="button"
                  className={`${MAP_BUTTON_CLASS} -ms-px rounded-s-none`}
                  aria-pressed={mapMode === "forecast"}
                  onClick={() => {
                    if (mapMode !== "forecast") {
                      setHourIndex(0);
                      setShouldForecastAutoPlay(true);
                    }
                    setMapMode("forecast");
                  }}
                >
                  <Clock className="size-4" aria-hidden="true" />
                  {messages.map.modeForecast}
                </button>
              </div>
              <button
                type="button"
                className={MAP_BUTTON_CLASS}
                aria-pressed={isLightningVisible}
                aria-label={messages.map.lightningLabel}
                onClick={() => setIsLightningVisible((isVisible) => !isVisible)}
              >
                <Zap className="size-4" aria-hidden="true" />
                {messages.map.lightning}
              </button>
            </div>
            <ul
              className="bg-surface/90 text-caption absolute right-4 bottom-4 z-[1000] m-0 flex max-w-[calc(100%-2rem)] list-none flex-wrap items-center gap-x-3 gap-y-1 rounded-sm px-3 py-2 backdrop-blur-[var(--surface-blur)] max-md:top-12 max-md:right-12 max-md:bottom-auto max-md:left-2 max-md:max-w-none"
              aria-label={messages.map.legendLabel}
            >
              {mapMode === "now" ? (
                <>
                  {CLOUD_LEVELS.map(({ key, swatchClass }) => (
                    <li
                      className="m-0 inline-flex items-center gap-[.35rem] whitespace-nowrap"
                      key={key}
                    >
                      <i
                        className={`size-[.9rem] rounded-[.25rem] ${swatchClass}`}
                      />
                      {messages.map.cloudLevels[key]}
                    </li>
                  ))}
                  <li className="m-0 inline-flex basis-full items-center gap-[.35rem] whitespace-nowrap">
                    <button
                      type="button"
                      className="text-fg hover:text-fg hover:bg-primary-100 inline-flex size-6 min-h-0 items-center justify-center rounded-full border-0 bg-transparent p-0"
                      aria-label={
                        isSatellitePlaying
                          ? messages.map.pauseLabel
                          : messages.map.playLabel
                      }
                      onClick={() =>
                        setPlayPreference(
                          isSatellitePlaying ? "paused" : "playing",
                        )
                      }
                    >
                      {isSatellitePlaying ? (
                        <Pause className="size-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="size-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <span aria-live="off">{getSatelliteCaption()}</span>
                  </li>
                </>
              ) : (
                <>
                  <li className="m-0 inline-flex items-center gap-[.35rem] whitespace-nowrap">
                    <i className="size-[.9rem] rounded-[.25rem] bg-neutral-500/50" />
                    {messages.map.forecastClouds}
                  </li>
                  {LEVELS.map((level) => (
                    <li
                      className="m-0 inline-flex items-center gap-[.35rem] whitespace-nowrap"
                      key={level}
                    >
                      <i
                        className={`size-[.9rem] rounded-[.25rem] ${RAIN_LEVEL_SWATCH_CLASS[level]}`}
                      />
                      {messages.levels[RAIN_LEVEL_KEYS[level]]}
                    </li>
                  ))}
                  <li className="m-0 flex basis-full items-center gap-2 whitespace-nowrap">
                    <RainForecastPlayer
                      forecast={forecast}
                      hourIndex={hourIndex}
                      onChangeHour={setHourIndex}
                      shouldAutoPlay={
                        shouldForecastAutoPlay && !isReducedMotionPreferred
                      }
                    />
                  </li>
                </>
              )}
              {isLightningVisible ? (
                <li className="m-0 inline-flex basis-full items-center gap-[.35rem] whitespace-nowrap">
                  <Zap
                    className="size-[.9rem] fill-[#FFD21F] stroke-[#1A1A2E]"
                    aria-hidden="true"
                  />
                  {getLightningSummary()}
                </li>
              ) : null}
            </ul>
          </div>
          <RainNowPanel
            status={status}
            forecast={forecast}
            hourIndex={hourIndex}
            placeName={getPlaceName()}
          />
        </div>
        <RainTimeline
          forecast={forecast}
          hourIndex={hourIndex}
          onSelectHour={handleSelectHour}
        />
      </section>
      <RainSummaryCards
        status={status}
        forecast={forecast}
        hasPastDays={!isFallback}
      />
      <RainForecastTabs
        status={status}
        forecast={forecast}
        view={view}
        onViewChange={setView}
        isFallback={isFallback}
      />
      <RainOfficialAlerts
        alerts={alerts[department.id] ?? null}
        departmentId={department.id}
        departmentName={department.name}
      />
    </>
  );
}
