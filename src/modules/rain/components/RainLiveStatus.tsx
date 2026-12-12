"use client";

import { useSyncExternalStore } from "react";
import messages from "../locales/es.json";
import { formatMessage } from "../utils/format";

const MINUTE_MS = 60 * 1000;

function subscribe(onChange: () => void) {
  const intervalId = setInterval(onChange, 15 * 1000);
  return () => clearInterval(intervalId);
}

const getMinuteSnapshot = () => Math.floor(Date.now() / MINUTE_MS);
const getServerSnapshot = () => 0;

export function RainLiveStatus({ syncedAt }: { syncedAt: number | null }) {
  const currentMinute = useSyncExternalStore(
    subscribe,
    getMinuteSnapshot,
    getServerSnapshot,
  );
  let label: string = messages.live.connecting;
  if (syncedAt !== null) {
    const minutes = Math.max(
      0,
      currentMinute - Math.floor(syncedAt / MINUTE_MS),
    );
    label =
      minutes < 1
        ? messages.live.justNow
        : formatMessage(messages.live.minutesAgo, { minutes });
  }
  return (
    <span className="text-caption text-fg-muted inline-flex items-center gap-2 whitespace-nowrap">
      <b className="bg-success-500 size-2 rounded-full" />
      <span role="status">{label}</span>
    </span>
  );
}
