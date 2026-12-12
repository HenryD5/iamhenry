import { ENABLED_DEPARTMENTS } from "../content/departments";
import { getCloudGrid } from "../services/cloud-grid";
import { getRainGrid } from "../services/rain-grid";
import { RainMapDataLoader } from "./RainMapDataLoader";

// Componente de servidor dentro de un Suspense: la página no espera a
// Open-Meteo, que puede tardar o fallar, y las rejillas llegan por streaming.
export async function RainMapData() {
  const [gridEntries, cloudEntries] = await Promise.all([
    Promise.all(
      ENABLED_DEPARTMENTS.map(
        async (department) =>
          [department.id, await getRainGrid(department.id)] as const,
      ),
    ),
    Promise.all(
      ENABLED_DEPARTMENTS.map(
        async (department) =>
          [department.id, await getCloudGrid(department.id)] as const,
      ),
    ),
  ]);
  return (
    <RainMapDataLoader
      mapData={{
        grids: Object.fromEntries(gridEntries),
        cloudGrids: Object.fromEntries(cloudEntries),
      }}
    />
  );
}
