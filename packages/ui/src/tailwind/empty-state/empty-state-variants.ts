// Generated from components/empty-state by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of empty-state-variants.ts: the same exports, with the styles as utility
// classes. Needs tokens.css.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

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

// A centered block on a faint tint of the text color with the theme's radius, never a dashed edge.
// Nothing moves, so nothing animates.
const root = [
  // The theme tokens it reads.
  "[--_fg:var(--ow-fg)] [--_muted:var(--ow-muted)] [--_radius:var(--ow-radius)]",
  "[--_tint:color-mix(in_oklab,var(--_fg)_4%,transparent)]",
  "[--_icon-bg:color-mix(in_oklab,var(--_fg)_8%,transparent)] [--_icon-fg:var(--_muted)]",
  "[--_title-fg:var(--_fg)] [--_title-weight:500]",
  // Box.
  "flex flex-col items-center box-border min-w-0 py-(--_py) px-(--_px) rounded-(--_radius)",
  "bg-(color:--_tint)",
  // Type.
  "text-(color:--_fg) text-[0.875rem] leading-[1.5] text-center",
  // Invisible until forced colors draw it as the edge, or more contrast asks for it at 3:1.
  "outline-1 -outline-offset-1 outline-transparent contrast-more:outline-(color:--ow-edge)",
];

// A one-liner: "Nothing yet" says less than a title.
const quiet = [
  "not-has-[[data-slot=empty-state-description]]:[--_title-fg:var(--_muted)]",
  "not-has-[[data-slot=empty-state-description]]:[--_title-weight:400]",
];

const variants = cva(root, {
  variants: {
    size: {
      sm: [
        "[--_py:24px] [--_px:20px] [--_gap:8px] [--_icon:32px] [--_glyph:16px]",
        "[--_title-size:0.875rem]",
        ...quiet,
      ],
      md: "[--_py:48px] [--_px:24px] [--_gap:12px] [--_icon:40px] [--_glyph:20px] [--_title-size:0.875rem]",
      lg: "[--_py:64px] [--_px:24px] [--_gap:16px] [--_icon:48px] [--_glyph:24px] [--_title-size:1rem]",
    },
    tone: {
      default: "",
      critical:
        "[--_icon-bg:color-mix(in_oklab,var(--ow-critical)_12%,transparent)] [--_icon-fg:var(--ow-critical)]",
    },
  },
  defaultVariants: { size: "md", tone: "default" },
});

/** The root's classes. */
export function emptyStateVariants({ size, tone }: EmptyStateVariantProps = {}): string {
  return cn(variants({ size, tone }));
}

// A tile, three quarters of the theme's radius round, holding an svg.
const icon = [
  "flex flex-none items-center justify-center box-border size-(--_icon) mb-(--_gap)",
  "rounded-[calc(var(--_radius)_*_0.75)] bg-(color:--_icon-bg) text-(color:--_icon-fg)",
  "[&>svg]:flex-none [&>svg]:size-(--_glyph)",
];

const title = [
  "m-0 text-(color:--_title-fg) text-[length:var(--_title-size)] font-[weight:var(--_title-weight)]",
  "leading-[1.5]",
];

const description = [
  "max-w-[28rem] m-0 mt-[4px] text-(color:--_muted) text-[0.875rem] leading-[1.5]",
];

const actions = ["flex flex-wrap items-center justify-center gap-2 mt-(--_gap)"];

/** The classes of the other parts. */
export const emptyStateSlots: Record<"icon" | "title" | "description" | "actions", string> = {
  icon: icon.join(" "),
  title: title.join(" "),
  description: description.join(" "),
  actions: actions.join(" "),
};
