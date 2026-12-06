// No "use client": a Pagination's classes can be used from Server Components.
import { cn } from "../../core/cn";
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

const sizeClass: Record<PaginationSize, string> = {
  sm: "ow-pagination--sm",
  md: "ow-pagination--md",
  lg: "ow-pagination--lg",
};

const partClass: Record<PaginationLinkPart, string> = {
  link: "ow-pagination__link",
  previous: "ow-pagination__previous",
  next: "ow-pagination__next",
};

/** The root's classes. */
export function paginationVariants({ size = "md" }: PaginationVariantProps = {}): string {
  return cn("ow-pagination", sizeClass[size]);
}

/** A page's, Previous's, or Next's classes: Button's ghost of that size, and the part's own. */
export function paginationLinkVariants({
  size = "md",
  part = "link",
}: PaginationLinkVariantProps = {}): string {
  return cn(buttonVariants({ variant: "ghost", size }), partClass[part]);
}

/** The classes of the other parts. The chevrons sit in Button's icon box. */
export const paginationSlots: {
  readonly list: "ow-pagination__list";
  readonly item: "ow-pagination__item";
  readonly ellipsis: "ow-pagination__ellipsis";
  readonly icon: typeof buttonSlots.icon;
} = {
  list: "ow-pagination__list",
  item: "ow-pagination__item",
  ellipsis: "ow-pagination__ellipsis",
  icon: buttonSlots.icon,
};
