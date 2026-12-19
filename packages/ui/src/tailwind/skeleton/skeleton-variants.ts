// Generated from components/skeleton by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of skeleton-variants.ts: the same exports, with the styles as utility classes.
// Needs tokens.css, and from the bridge (tailwind.css) the ow-skeleton-pulse keyframes.

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";

export type SkeletonVariant = "text" | "circle" | "rect";

export interface SkeletonVariantProps {
  /**
   * The shape: `rect` a box with the theme's corners, `circle` a disc (an avatar), `text` a stack
   * of lines, each as tall as a line of the text around it. @default "rect"
   */
  variant?: SkeletonVariant | undefined;
}

// A placeholder: it pulses with opacity alone, and holds still when motion is reduced.
const root = [
  "block box-border [--_bar:0.8em]",
  "animate-[ow-skeleton-pulse_2s_var(--ow-ease-in-out)_infinite] motion-reduce:animate-none",
];

// The shapes carry the tint, a tint of the text color with no edge. The outline is invisible
// until forced colors draw it as the edge, or more contrast asks for it at 3:1.
const tint = [
  "bg-[color-mix(in_oklab,var(--ow-fg)_8%,transparent)]",
  "outline-1 -outline-offset-1 outline-transparent contrast-more:outline-(color:--ow-edge)",
];

const variantStyles = {
  // A stack of lines, with no tint of its own.
  text: "grid",
  // An avatar's size until it is given its own; both sides, so a flex row never stretches it.
  circle: [...tint, "flex-none size-[40px] rounded-[50%]"],
  // A control's height until it is given its own.
  rect: [...tint, "h-[40px] rounded-(--ow-radius)"],
};

const variants = cva(root, {
  variants: { variant: variantStyles },
  defaultVariants: { variant: "rect" },
});

/** The root's classes. */
export function skeletonVariants({ variant }: SkeletonVariantProps = {}): string {
  return cn(variants({ variant }));
}

// One line box tall: the bar, centered by its margins, which a grid keeps. The last of several
// lines is shorter, as a paragraph's is.
const line = [
  ...tint,
  "h-(--_bar) my-[calc((1lh_-_var(--_bar))_/_2)] rounded-[calc(var(--ow-radius)_/_2)]",
  "last:not-first:w-[60%]",
];

/** The classes of the inner parts. */
export const skeletonSlots: Record<"line", string> = { line: line.join(" ") };
