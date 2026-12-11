import type { Metadata } from "next";
import { CloudRain } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import { AppContainer } from "@/shared/components/app/AppContainer";
import { createPageMetadata } from "@/shared/seo/metadata";
import { RainLightningData } from "../components/RainLightningData";
import { RainTool } from "../components/RainTool";
import { ENABLED_DEPARTMENTS } from "../content/departments";
import messages from "../locales/es.json";
import { RAIN_PATH } from "../routes";
import { getCloudGrid } from "../services/cloud-grid";
import { getRainGrid } from "../services/rain-grid";
import { getSenamhiAlerts } from "../services/senamhi";

export function getRainMetadata(): Metadata {
  return {
    ...createPageMetadata({
      title: messages.page.metadataTitle,
      description: messages.page.metadataDescription,
      path: RAIN_PATH,
    }),
    robots: { index: false, follow: false },
  };
}

interface RainViewProps {
  header: ReactNode;
}

export async function RainView({ header }: RainViewProps) {
  const gridEntries = await Promise.all(
    ENABLED_DEPARTMENTS.map(
      async (department) =>
        [department.id, await getRainGrid(department.id)] as const,
    ),
  );
  const grids = Object.fromEntries(gridEntries);
  const cloudEntries = await Promise.all(
    ENABLED_DEPARTMENTS.map(
      async (department) =>
        [department.id, await getCloudGrid(department.id)] as const,
    ),
  );
  const cloudGrids = Object.fromEntries(cloudEntries);
  const alertEntries = await Promise.all(
    ENABLED_DEPARTMENTS.map(
      async (department) =>
        [department.id, await getSenamhiAlerts(department.id)] as const,
    ),
  );
  const alerts = Object.fromEntries(alertEntries);

  return (
    <>
      {header}
      <main id="main-content" className="pt-16 max-md:pt-14">
        <AppContainer>
          <RainTool
            grids={grids}
            cloudGrids={cloudGrids}
            alerts={alerts}
            lightningSlot={
              <Suspense fallback={null}>
                <RainLightningData />
              </Suspense>
            }
            intro={
              <div className="flex items-center gap-[.9rem]">
                <span
                  className="grid size-[3.4rem] place-items-center rounded-[1rem] bg-[linear-gradient(140deg,var(--primary-400),var(--primary-500)_55%,var(--primary-800))] text-white"
                  aria-hidden="true"
                >
                  <CloudRain className="size-8" />
                </span>
                <div>
                  <h1 className="text-h2 m-0">{messages.page.title}</h1>
                  <p className="text-body-sm text-fg-muted m-0 mt-[.2rem]">
                    {messages.page.lead}
                  </p>
                </div>
              </div>
            }
          />
          <noscript>
            <p className="text-body-sm text-fg-muted m-0 py-6">
              {messages.page.noScript}
            </p>
          </noscript>
        </AppContainer>
      </main>
    </>
  );
}
