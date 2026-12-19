// Generated from components/pagination by scripts/build-tailwind.ts; do not edit.
// The Tailwind CSS v4 twin of pagination-variants.ts: the same exports, with the styles as utility classes.
// Needs tokens.css, and Button's (the pages are its ghost).

import { cva } from "class-variance-authority";
import { cn } from "../lib/cn";
import { buttonSlots, buttonVariants } from "../button/button-variants";

export type PaginationSize = "sm" | "md" | "lg";

export interface PaginationVariantProps {
  /** Button's sizes: the pages are 32, 40, or 48px tall. @default "md" */
  size?: PaginationSize | undefined;
}

/** The parts drawn as Button's ghost: a page, Previous, and Next. */
export type PaginationLinkPart = "link" | "previous" | "next";

export interface PaginationLinkVariantProps extends PaginationVariantProps {
  /** @default "link" */
  part?: PaginationLinkPart | undefined;
}

// Glide's container: relative isolate keeps the highlight inside it, behind the pages. --_cell is
// a page's height, which the ellipsis takes as its box.
const root = cva("relative isolate flex w-fit max-w-full tabular-nums", {
  variants: {
    size: {
      sm: "[--_cell:32px] text-[0.8125rem] leading-[1.25]",
      md: "[--_cell:40px] text-[0.875rem] leading-[1.25]",
      lg: "[--_cell:48px] text-[1rem] leading-[1.25]",
    },
  },
  defaultVariants: { size: "md" },
});

/** The root's classes. */
export function paginationVariants({ size }: PaginationVariantProps = {}): string {
  return cn(root({ size }));
}

// Every item: Glide lights the one under the pointer, so Button's own hover tint stays off.
const control = "pointer-fine:hover:not-data-disabled:[--_tint:transparent]";

// The chevrons point the way through the pages, so they turn around in right-to-left writing.
const step = ["[&_svg:dir(rtl)]:[scale:-1_1]"];

const parts: Record<PaginationLinkPart, string[]> = {
  // A page number is at least as wide as it is tall. The current page is Toggle Group's accent key
  // (the accent over the page, opaque, with accent text that leans toward the text color), which a
  // press does not move or darken; in forced colors, the system highlight.
  link: [
    "min-w-[calc(2_*_var(--_py)_+_1lh)]",
    "[--_key:color-mix(in_oklab,var(--ow-accent)_14%,var(--ow-raised-bg))]",
    "[--_on:color-mix(in_oklab,var(--ow-accent)_70%,var(--ow-fg))]",
    "forced-colors:[--_key:Highlight] forced-colors:[--_on:HighlightText]",
    "aria-[current=page]:text-(color:--_on) aria-[current=page]:before:bg-(color:--_key)",
    "aria-[current=page]:held:before:bg-(color:--_key) aria-[current=page]:[--_press:1]",
    "aria-[current=page]:cursor-default forced-colors:aria-[current=page]:forced-color-adjust-none",
  ],
  previous: step,
  next: step,
};

/** A page's, Previous's, or Next's classes: Button's ghost of that size, and the part's own. */
export function paginationLinkVariants({
  size = "md",
  part = "link",
}: PaginationLinkVariantProps = {}): string {
  return cn(buttonVariants({ variant: "ghost", size }), control, parts[part].join(" "));
}

// Three dots in a page's box, in the muted text color.
const ellipsis = [
  "inline-flex flex-none items-center justify-center min-w-(--_cell) h-(--_cell)",
  "text-(color:--ow-muted) [&>svg]:block [&>svg]:size-[calc(1em_+_2px)]",
];

/** The classes of the other parts. The chevrons sit in Button's icon box. */
export const paginationSlots: Record<"list" | "item" | "ellipsis" | "icon", string> = {
  list: "flex flex-wrap items-center justify-center gap-[4px] m-0 p-0 list-['']",
  item: "flex",
  ellipsis: ellipsis.join(" "),
  icon: buttonSlots.icon,
};
