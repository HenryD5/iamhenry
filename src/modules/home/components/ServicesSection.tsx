import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { serviceOffers, serviceSteps } from "../content/services.content";
import { AppContactIcon } from "@/shared/components/app/AppContactIcon";
import { AppContainer } from "@/shared/components/app/AppContainer";
import { AppIcon } from "@/shared/components/app/AppIcon";
import { AppSectionHeading } from "@/shared/components/app/AppSectionHeading";
import type { ContactTriggerRenderer } from "@/shared/types/contact-trigger.types";

interface ServicesSectionProps {
  renderContactTrigger: ContactTriggerRenderer;
}

export async function ServicesSection({
  renderContactTrigger,
}: ServicesSectionProps) {
  const translate = await getTranslations("home");

  return (
    <section
      className="bg-surface-raised relative scroll-mt-20 overflow-hidden py-30 max-md:py-18"
      id="servicios"
      data-motion-section="services"
    >
      <AppContainer>
        <AppSectionHeading
          className="mb-14 max-md:mb-[2.2rem]"
          eyebrow={translate("services.eyebrow")}
          title={translate("services.title")}
          accent={translate("services.accent")}
          description={translate("services.lead")}
        />
        <div className="grid grid-cols-3 gap-[1.4rem] max-lg:grid-cols-1">
          {serviceOffers.map((offer) => (
            <article
              className={`bg-surface flex flex-col gap-4 rounded-md border p-[1.8rem] max-md:p-[1.6rem] ${offer.isFeatured ? "border-primary-500" : "border-line"}`}
              data-motion-item="service-card"
              key={offer.id}
            >
              <span className="bg-primary-500 grid size-[3.2rem] place-items-center rounded-full text-white">
                <AppIcon name={offer.icon} />
              </span>
              <h3 className="text-h4 m-0">{translate(offer.titleKey)}</h3>
              <p className="text-body-sm text-fg-muted m-0 max-w-none">
                {translate(offer.descriptionKey)}
              </p>
              <ul
                className="m-0 grid list-none gap-[.6rem] p-0"
                aria-label={translate("services.includesLabel")}
              >
                {offer.includeKeys.map((includeKey) => (
                  <li
                    className="text-body-sm m-0 flex items-start gap-[.6rem] font-medium"
                    key={includeKey}
                  >
                    <AppIcon
                      name="check"
                      className="text-primary-500 mt-[.2rem] size-[1.1rem] shrink-0 fill-none stroke-current stroke-2"
                    />
                    {translate(includeKey)}
                  </li>
                ))}
              </ul>
              <Link
                className="text-body-sm mt-auto w-fit pt-2 font-semibold text-(--accent-text)"
                href={offer.proofHref}
              >
                {translate(offer.proofKey)}
              </Link>
              {renderContactTrigger({
                className: `btn btn--md gap-[.6rem] self-start ${offer.isFeatured ? "focus-visible:text-white" : "btn--outline"}`,
                ariaLabel: translate(offer.actionLabelKey),
                children: (
                  <>
                    <AppContactIcon />
                    {translate("services.action")}
                  </>
                ),
              })}
            </article>
          ))}
        </div>
        <h3 className="text-h4 mt-14 mb-6 max-md:mt-10">
          {translate("services.steps.title")}
        </h3>
        <ol className="m-0 grid list-none grid-cols-4 gap-[1.4rem] p-0 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {serviceSteps.map((step, index) => (
            <li className="border-line m-0 border-t pt-4" key={step.titleKey}>
              <span
                className="text-caption font-mono text-(--accent-text)"
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <b className="text-body mt-1 block font-semibold">
                {translate(step.titleKey)}
              </b>
              <span className="text-body-sm text-fg-muted">
                {translate(step.descriptionKey)}
              </span>
            </li>
          ))}
        </ol>
      </AppContainer>
    </section>
  );
}
