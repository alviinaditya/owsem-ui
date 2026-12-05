// No "use client": an Empty State's classes can be used from Server Components.
import { cn } from "../../core/cn";

export type EmptyStateSize = "sm" | "md" | "lg";

export type EmptyStateTone = "default" | "critical";

export interface EmptyStateVariantProps {
  /**
   * `"sm"` is a one-line "nothing yet" inside a section or a dialog, `"md"` fills a section, and
   * `"lg"` stands in for a whole page. @default "md"
   */
  size?: EmptyStateSize | undefined;
  /** `"critical"` is a failure: the Icon takes the critical tint. @default "default" */
  tone?: EmptyStateTone | undefined;
}

const sizeClass: Record<EmptyStateSize, string> = {
  sm: "ow-empty-state--sm",
  md: "ow-empty-state--md",
  lg: "ow-empty-state--lg",
};

const toneClass: Record<EmptyStateTone, string> = {
  default: "ow-empty-state--default",
  critical: "ow-empty-state--critical",
};

/** The root's classes. */
export function emptyStateVariants({
  size = "md",
  tone = "default",
}: EmptyStateVariantProps = {}): string {
  return cn("ow-empty-state", sizeClass[size], toneClass[tone]);
}

/** The classes of the other parts. */
export const emptyStateSlots = {
  icon: "ow-empty-state__icon",
  title: "ow-empty-state__title",
  description: "ow-empty-state__description",
  actions: "ow-empty-state__actions",
} as const;
