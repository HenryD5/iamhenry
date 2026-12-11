"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LOCATION_MIN_MOVE_KM } from "../content/departments";
import type { DepartmentBounds } from "../types/rain.types";
import { getDistanceKm, isInsideBounds } from "../utils/geo";

export type DeviceLocationStatus =
  | "idle"
  | "requesting"
  | "tracking"
  | "denied"
  | "unavailable"
  | "failed"
  | "outside";

interface UseDeviceLocationInput {
  bounds: DepartmentBounds | undefined;
  onLocate: (lat: number, lon: number) => void;
}

export function useDeviceLocation({
  bounds,
  onLocate,
}: UseDeviceLocationInput) {
  const [status, setStatus] = useState<DeviceLocationStatus>("idle");
  const watchIdRef = useRef<number | null>(null);
  const lastPositionRef = useRef<{ lat: number; lon: number } | null>(null);
  const boundsRef = useRef(bounds);
  const onLocateRef = useRef(onLocate);

  useEffect(() => {
    boundsRef.current = bounds;
    onLocateRef.current = onLocate;
  });

  const clearWatch = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    lastPositionRef.current = null;
  }, []);

  const stop = useCallback(() => {
    clearWatch();
    setStatus("idle");
  }, [clearWatch]);

  const start = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus("unavailable");
      return;
    }
    clearWatch();
    setStatus("requesting");
    watchIdRef.current = navigator.geolocation.watchPosition(
      ({ coords }) => {
        const position = { lat: coords.latitude, lon: coords.longitude };
        const currentBounds = boundsRef.current;
        if (
          !currentBounds ||
          !isInsideBounds(currentBounds, position.lat, position.lon)
        ) {
          clearWatch();
          setStatus("outside");
          return;
        }
        const last = lastPositionRef.current;
        if (last && getDistanceKm(last, position) < LOCATION_MIN_MOVE_KM)
          return;
        lastPositionRef.current = position;
        setStatus("tracking");
        onLocateRef.current(position.lat, position.lon);
      },
      (error) => {
        clearWatch();
        setStatus(error.code === error.PERMISSION_DENIED ? "denied" : "failed");
      },
      { maximumAge: 120000, timeout: 15000 },
    );
  }, [clearWatch]);

  useEffect(() => clearWatch, [clearWatch]);

  return { status, start, stop };
}
