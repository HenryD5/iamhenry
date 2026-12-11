const LOCALE = "es-PE";

// Open-Meteo entrega segundos Unix; se desplazan al huso del punto y se leen como UTC.
function toZonedDate(seconds: number, utcOffsetSeconds: number): Date {
  return new Date((seconds + utcOffsetSeconds) * 1000);
}

export function formatHour(seconds: number, utcOffsetSeconds: number): string {
  return toZonedDate(seconds, utcOffsetSeconds).toLocaleTimeString(LOCALE, {
    hour: "numeric",
    hour12: true,
    timeZone: "UTC",
  });
}

export function formatShortWeekday(
  seconds: number,
  utcOffsetSeconds: number,
): string {
  return toZonedDate(seconds, utcOffsetSeconds).toLocaleDateString(LOCALE, {
    weekday: "short",
    timeZone: "UTC",
  });
}

export function formatDay(
  seconds: number,
  utcOffsetSeconds: number,
  isLong = false,
): string {
  return toZonedDate(seconds, utcOffsetSeconds).toLocaleDateString(LOCALE, {
    weekday: isLong ? "long" : "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function isMidnight(seconds: number, utcOffsetSeconds: number): boolean {
  return toZonedDate(seconds, utcOffsetSeconds).getUTCHours() === 0;
}

export function isSameZonedDay(
  secondsA: number,
  secondsB: number,
  utcOffsetSeconds: number,
): boolean {
  return (
    toZonedDate(secondsA, utcOffsetSeconds).toISOString().slice(0, 10) ===
    toZonedDate(secondsB, utcOffsetSeconds).toISOString().slice(0, 10)
  );
}

export function formatMillimeters(value: number): string {
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} mm`;
}

export function formatMessage(
  template: string,
  values: Readonly<Record<string, string | number>>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/** Hora y minutos en Lima de una fecha ISO (p. ej. la imagen del satélite). */
export function formatClockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(LOCALE, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "America/Lima",
  });
}

/** «14 dic» a partir de una fecha AAAA-MM-DD. */
export function formatShortDate(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00Z`).toLocaleDateString(LOCALE, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/** Hora local en que Open-Meteo renueva la cuota diaria (medianoche UTC). */
export function formatQuotaResetTime(now: Date): string {
  const reset = new Date(now);
  reset.setUTCHours(24, 0, 0, 0);
  return reset.toLocaleTimeString(LOCALE, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
