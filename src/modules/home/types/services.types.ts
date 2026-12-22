export interface ServiceOffer {
  id: string;
  icon: "robot" | "store" | "briefcase";
  titleKey: string;
  descriptionKey: string;
  includeKeys: readonly string[];
  /** Enlace a un trabajo real que respalda el servicio. */
  proofKey: string;
  proofHref: string;
  actionLabelKey: string;
  isFeatured: boolean;
}

export interface ServiceStep {
  titleKey: string;
  descriptionKey: string;
}
