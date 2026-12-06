// Generated from components/password-input by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of password-input-variants.ts: the same exports, with the styles as
// utility classes. Needs tokens.css, and Input's, Button's, Icon Morph's, and Meter's twins, which
// draw the field, the toggle, its icons, and the strength.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

export type PasswordInputSize = "sm" | "md" | "lg";

export interface PasswordInputVariantProps {
  /** Input's sizes: 32, 40, or 48 px tall. @default "md" */
  size?: PasswordInputSize | undefined;
}

// Input's font and --py for the size, so the root measures the field as Input does.
const sizeStyles = {
  sm: "[--py:0.6058em] text-[0.8125rem] leading-[1.25]",
  md: "[--py:0.8036em] text-[0.875rem] leading-[1.25]",
  lg: "[--py:0.875em] text-[1rem] leading-[1.25]",
};

// Places the toggle over the Input's end. The field's height, and the toggle's side: that less 4px
// each way.
const root = [
  "group/ow-password-input relative flex w-full min-w-0",
  "[--_field:calc(2_*_max(var(--py),calc((24px_-_1lh)_/_2))_+_1lh)] [--_square:calc(var(--_field)_-_8px)]",
];

const rootStyles = cva(root, {
  variants: { size: sizeStyles },
  defaultVariants: { size: "md" },
});

/** The root's classes: it holds the Input and places the toggle over its end. */
export function passwordInputVariants({ size }: PasswordInputVariantProps = {}): string {
  return cn(rootStyles({ size }));
}

// Merged into Input's classes: the text stops short of the toggle (through Input's --_pe, so a
// pe-* of yours still wins), and the tint deepens while the pointer is anywhere on the root.
const input = [
  "[--_pe:calc(4px_+_var(--_square))]",
  "pointer-fine:group-hover/ow-password-input:not-data-disabled:not-disabled:not-ow-input-readonly:not-ow-input-invalid:[--_bg:color-mix(in_oklab,var(--ow-fg)_9%,transparent)]",
];

// Merged into IconButton's classes: a flat square inset 4px, in the field's font, so --py makes it
// exactly the square; the radius is the field's less that inset. Muted until hovered.
const toggle = [
  "absolute top-[4px] end-[4px] text-[length:inherit] [--py:calc((var(--_square)_-_1lh)_/_2)]",
  "rounded-[max(0px,calc(var(--ow-radius)_-_4px))]",
  "not-data-disabled:not-disabled:text-(color:--ow-muted)",
  "pointer-fine:hover:not-data-disabled:not-disabled:text-(color:--ow-fg)",
];

// Holds the Meter and its status region. Whatever follows sits a little further off than the
// Meter's label above, so the track reads as the label's.
const strength = ["relative not-last:mb-[0.375em]"];

// Says each new level, or each rule that changes, once, unseen.
const status = ["absolute size-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]"];

// The requirements: the tokens they read, and how far an icon shrinks while hidden (not at all
// with the motion scale at 0), in the type of a Field's description.
const requirements = [
  "relative text-[0.8125rem] leading-[1.4]",
  "[--_fg:var(--ow-fg)] [--_muted:var(--ow-muted)] [--_good:var(--ow-good)] [--_critical:var(--ow-critical)]",
  "[--_scale:calc(1_-_0.05_*_var(--ow-motion-scale))]",
];

const requirementList = ["m-0 flex list-none flex-col gap-[0.25em] p-0"];

// Muted; good once met, critical while unmet in an invalid list.
const requirement = [
  "group/ow-password-requirement flex items-start gap-[0.5em] text-(color:--_muted)",
  "data-met:text-[color:color-mix(in_oklab,var(--_good)_70%,var(--_fg))]",
  "data-invalid:text-(color:--_critical)",
];

// As tall as a line, so the icon centers on the first line of a label that wraps.
const requirementIcon = ["inline-grid w-[calc(1em_+_2px)] h-[1lh] flex-none place-items-center"];

// The circle and the check share the cell and cross-fade, growing in from a little smaller; with
// reduced motion, only the fade.
const icon = [
  "[grid-area:1/1] w-full h-auto will-change-[scale]",
  "transition-[opacity,scale] duration-150 ease-(--ow-ease-out) motion-reduce:transition-[opacity]",
];

const requirementCircle = [
  ...icon,
  "group-data-met/ow-password-requirement:opacity-0 group-data-met/ow-password-requirement:scale-(--_scale)",
  "motion-reduce:group-data-met/ow-password-requirement:scale-none",
];

const requirementCheck = [
  ...icon,
  "text-(color:--_good)",
  "group-not-data-met/ow-password-requirement:opacity-0 group-not-data-met/ow-password-requirement:scale-(--_scale)",
  "motion-reduce:group-not-data-met/ow-password-requirement:scale-none",
];

/**
 * The classes of the inner parts. The input is an Input and the toggle an IconButton, so each
 * also carries that component's own classes.
 */
export const passwordInputSlots: Record<
  | "input"
  | "toggle"
  | "strength"
  | "status"
  | "requirements"
  | "requirementList"
  | "requirement"
  | "requirementIcon"
  | "requirementCircle"
  | "requirementCheck"
  | "requirementLabel"
  | "requirementState",
  string
> = {
  input: input.join(" "),
  toggle: toggle.join(" "),
  strength: strength.join(" "),
  status: status.join(" "),
  requirements: requirements.join(" "),
  requirementList: requirementList.join(" "),
  requirement: requirement.join(" "),
  requirementIcon: requirementIcon.join(" "),
  requirementCircle: requirementCircle.join(" "),
  requirementCheck: requirementCheck.join(" "),
  requirementLabel: "min-w-0",
  requirementState: status.join(" "),
};
