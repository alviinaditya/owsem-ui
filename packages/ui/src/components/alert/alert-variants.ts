// No "use client": an Alert's classes can be used from Server Components.
import { cn } from "../../core/cn";

export type AlertSize = "sm" | "md";

export type AlertTone = "neutral" | "accent" | "good" | "warning" | "critical";

export interface AlertVariantProps {
  /** `md` for a page, `sm` for a dialog or a compact card. @default "md" */
  size?: AlertSize | undefined;
  /** The tint and the icon. Never the only signal: the title and the icon's shape say it too. @default "neutral" */
  tone?: AlertTone | undefined;
}

const sizeClass: Record<AlertSize, string> = {
  sm: "ow-alert--sm",
  md: "ow-alert--md",
};

const toneClass: Record<AlertTone, string> = {
  neutral: "ow-alert--neutral",
  accent: "ow-alert--accent",
  good: "ow-alert--good",
  warning: "ow-alert--warning",
  critical: "ow-alert--critical",
};

/** The root's classes. */
export function alertVariants({ size = "md", tone = "neutral" }: AlertVariantProps = {}): string {
  return cn("ow-alert", sizeClass[size], toneClass[tone]);
}

/** The classes of the inner parts. */
export const alertSlots = {
  icon: "ow-alert__icon",
  title: "ow-alert__title",
  description: "ow-alert__description",
  actions: "ow-alert__actions",
} as const;
