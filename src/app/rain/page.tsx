import { ContactAppHeaderView } from "@/modules/contact/views/ContactAppHeaderView";
import { ContactFloatingTriggerView } from "@/modules/contact/views/ContactTriggerView";
import { getRainMetadata, RainView } from "@/modules/rain/views/RainView";
import { SiteLayout } from "@/shared/layouts/SiteLayout";

export const generateMetadata = getRainMetadata;

export default function RainPage() {
  return (
    <SiteLayout
      footerVariant="minimal"
      floatingContactTrigger={<ContactFloatingTriggerView />}
    >
      <RainView header={<ContactAppHeaderView />} />
    </SiteLayout>
  );
}
