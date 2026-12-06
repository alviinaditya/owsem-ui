// No "use client": a Status Dot's classes can be used from Server Components.
import { cn } from "../../core/cn";

export type StatusDotSize = "sm" | "md" | "lg";

export type StatusDotTone = "neutral" | "accent" | "good" | "warning" | "critical";

export interface StatusDotVariantProps {
  /** A 6, 8, or 10 px dot. @default "md" */
  size?: StatusDotSize | undefined;
  /** The dot's color. Never the only signal: keep a text label beside it. @default "neutral" */
  tone?: StatusDotTone | undefined;
  /** A wave that spreads from the dot and fades, for a live state. Still under reduced motion. */
  ping?: boolean | undefined;
}

const sizeClass: Record<StatusDotSize, string> = {
  sm: "ow-status-dot--sm",
  md: "ow-status-dot--md",
  lg: "ow-status-dot--lg",
};

const toneClass: Record<StatusDotTone, string> = {
  neutral: "ow-status-dot--neutral",
  accent: "ow-status-dot--accent",
  good: "ow-status-dot--good",
  warning: "ow-status-dot--warning",
  critical: "ow-status-dot--critical",
};

/** The root's classes. */
export function statusDotVariants({
  size = "md",
  tone = "neutral",
  ping,
}: StatusDotVariantProps = {}): string {
  return cn("ow-status-dot", sizeClass[size], toneClass[tone], ping && "ow-status-dot--ping");
}
