import { ENABLED_DEPARTMENTS } from "../content/departments";
import { getLightning } from "../services/lightning";
import { RainLightningLoader } from "./RainLightningLoader";

// Componente de servidor: se renderiza dentro de un Suspense porque los rayos
// se calculan en cada visita y pueden tardar.
export async function RainLightningData() {
  const entries = await Promise.all(
    ENABLED_DEPARTMENTS.map(
      async (department) =>
        [department.id, await getLightning(department.id)] as const,
    ),
  );
  return <RainLightningLoader lightning={Object.fromEntries(entries)} />;
}
