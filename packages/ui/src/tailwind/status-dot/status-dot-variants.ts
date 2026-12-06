// Generated from components/status-dot by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of status-dot-variants.ts: the same exports, with the styles as utility
// classes. Needs tokens.css, and from the bridge (tailwind.css) the ow-status-dot-ping keyframes.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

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

// A small round dot in a tone. The label beside it carries the meaning.
const root = [
  // How far the wave spreads, as a scale of the dot: less with a smaller motion scale.
  "[--_spread:calc(1_+_1.5_*_var(--ow-motion-scale))]",
  // Box.
  "relative inline-block flex-none box-border size-(--_size) rounded-[50%] align-middle",
  "bg-(color:--_color) [print-color-adjust:exact]",
  // The tint is gone: the dot is the text color.
  "forced-colors:bg-[CanvasText]",
];

const sizeStyles = {
  sm: "[--_size:6px]",
  md: "[--_size:8px]",
  lg: "[--_size:10px]",
};

const toneStyles = {
  neutral: "[--_color:var(--ow-muted)]",
  accent: "[--_color:var(--ow-accent)]",
  good: "[--_color:var(--ow-good)]",
  warning: "[--_color:var(--ow-warning)]",
  critical: "[--_color:var(--ow-critical)]",
};

// The wave: a copy of the dot that grows and fades, over and over, on its own layer. No wave when
// motion is reduced; the dot stays.
const ping = [
  "before:content-[''] before:absolute before:inset-0 before:rounded-[inherit]",
  "before:bg-(color:--_color) before:opacity-0 before:pointer-events-none",
  "before:will-change-[transform,opacity]",
  "before:animate-[ow-status-dot-ping_1.4s_var(--ow-ease-out)_infinite]",
  "motion-reduce:before:animate-none",
  "forced-colors:before:bg-[CanvasText]",
];

const variants = cva(root, {
  variants: { size: sizeStyles, tone: toneStyles, ping: { true: ping, false: "" } },
  defaultVariants: { size: "md", tone: "neutral", ping: false },
});

/** The root's classes. */
export function statusDotVariants({ size, tone, ping }: StatusDotVariantProps = {}): string {
  return cn(variants({ size, tone, ping }));
}
