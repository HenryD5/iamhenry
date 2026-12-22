import type { ServiceOffer, ServiceStep } from "../types/services.types";

export const serviceOffers = [
  {
    id: "assistants",
    icon: "robot",
    titleKey: "services.items.assistants.title",
    descriptionKey: "services.items.assistants.description",
    includeKeys: [
      "services.items.assistants.includes.knowledge",
      "services.items.assistants.includes.flows",
      "services.items.assistants.includes.control",
    ],
    proofKey: "services.items.assistants.proof",
    proofHref: "/portafolio/purafruit",
    actionLabelKey: "services.items.assistants.actionLabel",
    isFeatured: true,
  },
  {
    id: "web",
    icon: "store",
    titleKey: "services.items.web.title",
    descriptionKey: "services.items.web.description",
    includeKeys: [
      "services.items.web.includes.responsive",
      "services.items.web.includes.seo",
      "services.items.web.includes.sales",
    ],
    proofKey: "services.items.web.proof",
    proofHref: "/#portafolio",
    actionLabelKey: "services.items.web.actionLabel",
    isFeatured: false,
  },
  {
    id: "frontend",
    icon: "briefcase",
    titleKey: "services.items.frontend.title",
    descriptionKey: "services.items.frontend.description",
    includeKeys: [
      "services.items.frontend.includes.stack",
      "services.items.frontend.includes.redesign",
      "services.items.frontend.includes.quality",
    ],
    proofKey: "services.items.frontend.proof",
    proofHref: "/#experiencia",
    actionLabelKey: "services.items.frontend.actionLabel",
    isFeatured: false,
  },
] as const satisfies readonly ServiceOffer[];

export const serviceSteps = [
  {
    titleKey: "services.steps.talk.title",
    descriptionKey: "services.steps.talk.description",
  },
  {
    titleKey: "services.steps.proposal.title",
    descriptionKey: "services.steps.proposal.description",
  },
  {
    titleKey: "services.steps.build.title",
    descriptionKey: "services.steps.build.description",
  },
  {
    titleKey: "services.steps.launch.title",
    descriptionKey: "services.steps.launch.description",
  },
] as const satisfies readonly ServiceStep[];
