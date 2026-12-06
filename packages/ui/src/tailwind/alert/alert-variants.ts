// Generated from components/alert by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of alert-variants.ts: the same exports, with the styles as utility classes.
// Needs tokens.css.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

export type AlertSize = "sm" | "md";

export type AlertTone = "neutral" | "accent" | "good" | "warning" | "critical";

export interface AlertVariantProps {
  /** `md` for a page, `sm` for a dialog or a compact card. @default "md" */
  size?: AlertSize | undefined;
  /** The tint and the icon. Never the only signal: the title and the icon's shape say it too. @default "neutral" */
  tone?: AlertTone | undefined;
}

// An inline message: a flat tint of its tone with no edge, the outer radius, and the tone's icon at
// the start of the first line. The text stacks beside the icon.
const root = [
  // Box. The group of the icon, which steps closer in the small size.
  "group/ow-alert box-border grid grid-cols-[auto_minmax(0,1fr)] [align-items:start]",
  "rounded-(--ow-radius) bg-(color:--_tint) [print-color-adjust:exact]",
  // Muted leans toward the text color: it must read on every tint.
  "[--_soft:color-mix(in_oklab,var(--ow-muted)_70%,var(--ow-fg))]",
  // Invisible until forced colors draw it as the edge.
  "outline-1 -outline-offset-1 outline-transparent",
  // Type. The line height is in the sizes, after the font size it would otherwise lose to.
  "text-(color:--ow-fg) [overflow-wrap:anywhere]",
  // More contrast asked for: the edge comes back at 3:1.
  "contrast-more:outline-(color:--ow-edge)",
];

const sizeStyles = {
  sm: "[--_icon:16px] [--_line:1.125rem] gap-y-[2px] p-[12px] text-[0.8125rem] leading-[1.125rem]",
  md: "[--_icon:20px] [--_line:1.25rem] gap-y-[4px] p-[16px] text-[0.875rem] leading-[1.25rem]",
};

const toneStyles = {
  neutral: "[--_tone:var(--ow-muted)] [--_tint:color-mix(in_oklab,var(--ow-fg)_6%,transparent)]",
  accent:
    "[--_tone:var(--ow-accent)] [--_tint:color-mix(in_oklab,var(--ow-accent)_10%,transparent)]",
  good: "[--_tone:var(--ow-good)] [--_tint:color-mix(in_oklab,var(--ow-good)_10%,transparent)]",
  warning:
    "[--_tone:var(--ow-warning)] [--_tint:color-mix(in_oklab,var(--ow-warning)_12%,transparent)]",
  critical:
    "[--_tone:var(--ow-critical)] [--_tint:color-mix(in_oklab,var(--ow-critical)_10%,transparent)]",
};

const variants = cva(root, {
  variants: { size: sizeStyles, tone: toneStyles },
  defaultVariants: { size: "md", tone: "neutral" },
});

/** The root's classes. */
export function alertVariants({ size, tone }: AlertVariantProps = {}): string {
  return cn(variants({ size, tone }));
}

// As tall as a line of text, so the icon sits on the middle of the first line; with a title and
// more under it, it lifts to the top of the title's capitals.
const icon = [
  "flex items-center justify-center [grid-area:1/1] w-(--_icon) h-(--_line)",
  "me-[12px] group-data-[size=sm]/ow-alert:me-[10px] text-(color:--_tone)",
  "[&>svg]:block [&>svg]:flex-none [&>svg]:size-(--_icon)",
  // With a title and more under it, the icon's top meets the top of the title's capitals, which sit
  // in the middle of the line (Lucide draws 2 of its 24 units in from the edge).
  "group-has-[>[data-slot=alert-title]~*]/ow-alert:[&>svg]:translate-y-[calc((var(--\\_line)-1cap)/2-var(--\\_icon)/12)]",
  // The tint is gone; the icon is the text color.
  "forced-colors:text-[CanvasText]",
];

const title = ["col-start-2 m-0 font-semibold"];

// Paragraphs inside keep a small gap between them.
const description = ["col-start-2 m-0 text-(color:--_soft) [&>p]:m-0 [&>p+p]:mt-[6px]"];

// With the row gap, 12px under the text (10px small).
const actions = ["flex flex-wrap items-center gap-[8px] col-start-2 mt-[8px]"];

/** The classes of the inner parts. */
export const alertSlots: Record<"icon" | "title" | "description" | "actions", string> = {
  icon: icon.join(" "),
  title: title.join(" "),
  description: description.join(" "),
  actions: actions.join(" "),
};
