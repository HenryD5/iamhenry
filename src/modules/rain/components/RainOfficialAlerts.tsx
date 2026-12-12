import { TriangleAlert } from "lucide-react";
import { SENAMHI_LEVEL_CLASS } from "../content/senamhi";
import messages from "../locales/es.json";
import type { SenamhiAlert } from "../types/rain.types";
import { formatMessage, formatShortDate } from "../utils/format";
import { getSenamhiPageUrl } from "../utils/senamhi";

interface RainOfficialAlertsProps {
  alerts: readonly SenamhiAlert[] | null;
  departmentId: string;
  departmentName: string;
}

function getLevelLabel(level: number): string {
  const labels: Record<number, string> = messages.official.levels;
  return labels[level] ?? messages.official.levels[1];
}

function getDates(alert: SenamhiAlert): string {
  const values = {
    start: formatShortDate(alert.start),
    end: formatShortDate(alert.end),
  };
  return formatMessage(
    alert.isActive ? messages.official.activeUntil : messages.official.upcoming,
    values,
  );
}

export function RainOfficialAlerts({
  alerts,
  departmentId,
  departmentName,
}: RainOfficialAlertsProps) {
  const pageUrl = getSenamhiPageUrl(departmentId);
  const values = { department: departmentName };

  return (
    <section
      className="border-line mt-5 mb-16 border-t py-5"
      aria-labelledby="senamhi-alerts-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="senamhi-alerts-title"
          className="text-h5 m-0 inline-flex items-center gap-2"
        >
          <TriangleAlert
            className="text-warning-700 size-5"
            aria-hidden="true"
          />
          {formatMessage(messages.official.title, values)}
        </h2>
        <a
          className="text-body-sm font-semibold text-(--accent-text)"
          href={pageUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {messages.official.link}
        </a>
      </div>
      {alerts === null ? (
        <p className="text-body-sm text-fg-muted m-0 mt-3 max-w-none">
          {messages.official.error}
        </p>
      ) : alerts.length === 0 ? (
        <p className="text-body-sm text-fg-muted m-0 mt-3 max-w-none">
          {formatMessage(messages.official.none, values)}
        </p>
      ) : (
        <ul className="m-0 mt-3 grid list-none gap-2 p-0">
          {alerts.map((alert) => (
            <li key={alert.id} className="m-0">
              <a
                className="border-line hover:bg-primary-100/60 text-fg hover:text-fg flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border px-3 py-2 no-underline"
                href={alert.url}
                target="_blank"
                rel="noopener noreferrer"
                title={alert.title}
              >
                <span
                  className={`text-caption rounded-sm px-2 py-0.5 font-semibold ${SENAMHI_LEVEL_CLASS[alert.level] ?? SENAMHI_LEVEL_CLASS[1]}`}
                >
                  {getLevelLabel(alert.level)}
                </span>
                <span className="text-body-sm font-semibold">
                  {messages.official.kinds[alert.kind]}
                </span>
                <span className="text-body-sm text-fg-muted">
                  {getDates(alert)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
