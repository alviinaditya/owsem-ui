// No "use client": a Card's classes can be used from Server Components.
import { cn } from "../../core/cn";

export type CardVariant = "default" | "well";

export type CardSize = "sm" | "md" | "lg";

export interface CardVariantProps {
  /**
   * `"default"` is a panel resting on the surface shadow; `"well"` is a recessed panel in the well
   * material, with no shadow, for content that sits back. @default "default"
   */
  variant?: CardVariant | undefined;
  /** The padding: 16, 20, or 24 px. @default "md" */
  size?: CardSize | undefined;
}

const variantClass: Record<CardVariant, string> = {
  default: "ow-card--default",
  well: "ow-card--well",
};

const sizeClass: Record<CardSize, string> = {
  sm: "ow-card--sm",
  md: "ow-card--md",
  lg: "ow-card--lg",
};

/** The root's classes. */
export function cardVariants({ variant = "default", size = "md" }: CardVariantProps = {}): string {
  return cn("ow-card", variantClass[variant], sizeClass[size]);
}

/** The classes of the other parts. */
export const cardSlots = {
  header: "ow-card__header",
  title: "ow-card__title",
  description: "ow-card__description",
  action: "ow-card__action",
  content: "ow-card__content",
  footer: "ow-card__footer",
} as const;
