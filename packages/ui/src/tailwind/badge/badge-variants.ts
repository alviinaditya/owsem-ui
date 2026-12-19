// Generated from components/badge by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of badge-variants.ts: the same exports, with the styles as utility classes.
// Needs tokens.css.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

export type BadgeSize = "sm" | "md" | "lg";

export type BadgeTone = "neutral" | "accent" | "good" | "warning" | "critical";

export interface BadgeVariantProps {
  /** 20, 24, or 28 px tall, with 12, 13, or 14 px text. @default "md" */
  size?: BadgeSize | undefined;
  /** A tint of the tone with text in the tone. Never the only signal: the text says it. @default "neutral" */
  tone?: BadgeTone | undefined;
}

// A small pill label: a flat tint of its tone with text in the tone, no edge.
const root = [
  // Box.
  "box-border inline-flex flex-none items-center justify-center py-0 border-0 rounded-[999px]",
  "bg-(color:--_bg) [print-color-adjust:exact] align-middle",
  // Invisible until forced colors draw it as the edge.
  "outline-1 -outline-offset-1 outline-transparent",
  // Type.
  "font-[family-name:inherit] font-medium no-underline whitespace-nowrap",
  "text-(color:--_fg)",
  // A leading (or trailing) icon, as tall as the text.
  "[&>svg]:flex-none [&>svg]:size-[1em]",
  // More contrast asked for: the edge comes back at 3:1.
  "contrast-more:not-focus-visible:outline-(color:--ow-edge)",
  // Rendered as a link or a button: the focus ring, 2px outside the pill.
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--ow-focus)",
  "forced-colors:focus-visible:outline-[Highlight]",
];

// The line height comes after the font size, which would replace it in cn().
const sizeStyles = {
  sm: "gap-[4px] min-h-[20px] px-[8px] text-[0.75rem] leading-none",
  md: "gap-[6px] min-h-[24px] px-[10px] text-[0.8125rem] leading-none",
  lg: "gap-[6px] min-h-[28px] px-[12px] text-[0.875rem] leading-none",
};

// Muted leans toward the text color, and so does each tone's text, as a selected pill: 70% of the
// tone keeps it at 4.5:1 or more on its tint, in both themes.
const toneStyles = {
  neutral:
    "[--_bg:color-mix(in_oklab,var(--ow-fg)_8%,transparent)] [--_fg:color-mix(in_oklab,var(--ow-muted)_70%,var(--ow-fg))]",
  accent:
    "[--_bg:color-mix(in_oklab,var(--ow-accent)_14%,transparent)] [--_fg:color-mix(in_oklab,var(--ow-accent)_70%,var(--ow-fg))]",
  good: "[--_bg:color-mix(in_oklab,var(--ow-good)_14%,transparent)] [--_fg:color-mix(in_oklab,var(--ow-good)_70%,var(--ow-fg))]",
  warning:
    "[--_bg:color-mix(in_oklab,var(--ow-warning)_14%,transparent)] [--_fg:color-mix(in_oklab,var(--ow-warning)_70%,var(--ow-fg))]",
  critical:
    "[--_bg:color-mix(in_oklab,var(--ow-critical)_14%,transparent)] [--_fg:color-mix(in_oklab,var(--ow-critical)_70%,var(--ow-fg))]",
};

const variants = cva(root, {
  variants: { size: sizeStyles, tone: toneStyles },
  defaultVariants: { size: "md", tone: "neutral" },
});

/**
 * The root's classes. Give a label of your own the look of a badge with it:
 *
 *   <span className={badgeVariants({ tone: "good" })}>Active</span>
 */
export function badgeVariants({ size, tone }: BadgeVariantProps = {}): string {
  return cn(variants({ size, tone }));
}
