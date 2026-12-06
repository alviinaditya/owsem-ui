// No "use client": a Badge's classes can be used from Server Components.
import { cn } from "../../core/cn";

export type BadgeSize = "sm" | "md" | "lg";

export type BadgeTone = "neutral" | "accent" | "good" | "warning" | "critical";

export interface BadgeVariantProps {
  /** 20, 24, or 28 px tall, with 12, 13, or 14 px text. @default "md" */
  size?: BadgeSize | undefined;
  /** A tint of the tone with text in the tone. Never the only signal: the text says it. @default "neutral" */
  tone?: BadgeTone | undefined;
}

const sizeClass: Record<BadgeSize, string> = {
  sm: "ow-badge--sm",
  md: "ow-badge--md",
  lg: "ow-badge--lg",
};

const toneClass: Record<BadgeTone, string> = {
  neutral: "ow-badge--neutral",
  accent: "ow-badge--accent",
  good: "ow-badge--good",
  warning: "ow-badge--warning",
  critical: "ow-badge--critical",
};

/**
 * The root's classes. Give a label of your own the look of a badge with it:
 *
 *   <span className={badgeVariants({ tone: "good" })}>Active</span>
 */
export function badgeVariants({ size = "md", tone = "neutral" }: BadgeVariantProps = {}): string {
  return cn("ow-badge", sizeClass[size], toneClass[tone]);
}
