// Generated from components/pagination by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { createContext, isValidElement, type ReactElement, useContext } from "react";
import { cn } from "../lib/cn";
import { GlideHighlight, useGlide } from "../lib/glide/use-glide";
import { useMergedRefs } from "../lib/merge-refs";
import {
  type PaginationLinkPart,
  type PaginationSize,
  type PaginationVariantProps,
  paginationLinkVariants,
  paginationSlots,
  paginationVariants,
} from "./pagination-variants";

// The root's size, for the parts that do not set their own.
const SizeContext = createContext<PaginationSize>("md");

// What Glide lights: the pages, Previous, and Next, whatever element renders them.
const ITEMS =
  '[data-slot="pagination-link"], [data-slot="pagination-previous"], [data-slot="pagination-next"]';

// Lucide icons (ISC): chevron-left, chevron-right, ellipsis.
const CHEVRON = { previous: "m15 18-6-6 6-6", next: "m9 18 6-6-6-6" } as const;

const glyph = (direction: "previous" | "next") => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={CHEVRON[direction]} />
  </svg>
);

const dots = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
    <circle cx="5" cy="12" r="1" />
  </svg>
);

export interface PaginationRootProps
  extends Omit<useRender.ComponentProps<"nav">, "className">,
    PaginationVariantProps {
  className?: string | undefined;
}

/**
 * The page links: a `nav` landmark named "Pagination" (pass your own `aria-label` in the page's
 * language) that lights the page under the pointer (Glide). `size` reaches every part in it.
 */
export function PaginationRoot({
  size = "md",
  className,
  render,
  ref,
  children,
  ...props
}: PaginationRootProps): ReactElement {
  const glide = useGlide<HTMLElement>({
    items: ITEMS,
    skip: '[aria-current="page"]',
    axis: "x",
  });
  const merged = useMergedRefs<HTMLElement>(glide.ref, ref);
  const defaults = {
    "data-slot": "pagination",
    "aria-label": "Pagination",
    className: cn(paginationVariants({ size }), className),
    "data-size": size,
    children: (
      <>
        <GlideHighlight glide={glide} />
        {children}
      </>
    ),
  };
  const element = useRender({
    defaultTagName: "nav",
    render,
    ref: merged,
    props: mergeProps<"nav">(defaults, props),
  });
  return <SizeContext value={size}>{element}</SizeContext>;
}

export interface PaginationListProps extends Omit<useRender.ComponentProps<"ul">, "className"> {
  className?: string | undefined;
}

/** The row of items. */
export function PaginationList({
  className,
  render,
  ref,
  ...props
}: PaginationListProps): ReactElement {
  const defaults = {
    "data-slot": "pagination-list",
    className: cn(paginationSlots.list, className),
  };
  return useRender({
    defaultTagName: "ul",
    render,
    ref,
    props: mergeProps<"ul">(defaults, props),
  });
}

export interface PaginationItemProps extends Omit<useRender.ComponentProps<"li">, "className"> {
  className?: string | undefined;
}

/** One item: holds a Link, Previous, Next, or an Ellipsis. */
export function PaginationItem({
  className,
  render,
  ref,
  ...props
}: PaginationItemProps): ReactElement {
  const defaults = {
    "data-slot": "pagination-item",
    className: cn(paginationSlots.item, className),
  };
  return useRender({
    defaultTagName: "li",
    render,
    ref,
    props: mergeProps<"li">(defaults, props),
  });
}

interface ControlProps extends Omit<useRender.ComponentProps<"a">, "className"> {
  className?: string | undefined;
  /** Button's sizes. @default the root's size */
  size?: PaginationSize | undefined;
  /**
   * Nothing to go to, such as Previous on the first page: dimmed, with `aria-disabled`, and no
   * longer a stop for Tab. A link becomes an `a` with no `href` (a router link passed to `render`
   * is set aside), and a `button` passed to `render` is disabled.
   */
  disabled?: boolean | undefined;
}

/** The props every page, Previous, and Next has, and what renders it. */
function useControl(
  part: PaginationLinkPart,
  { size, disabled, className, href, onClick, render, ...props }: ControlProps,
) {
  const rootSize = useContext(SizeContext);
  const resolved = size ?? rootSize;
  const own = {
    "data-slot": `pagination-${part}`,
    "data-size": resolved,
    className: cn(paginationLinkVariants({ size: resolved, part }), className),
  };
  if (!disabled) return { render, props: { ...own, href, onClick, ...props } };
  // It goes nowhere, whatever renders it: the address and the handlers of an element passed to
  // `render` would still work, so only a native button is kept, and it is disabled.
  const button = isValidElement(render) && render.type === "button";
  return {
    render: button ? render : undefined,
    props: {
      ...own,
      "aria-disabled": true as const,
      "data-disabled": "",
      ...(button ? { disabled: true } : {}),
      ...props,
    },
  };
}

export interface PaginationLinkProps extends ControlProps {
  /** This page: drawn as the accent-tint key, with `aria-current="page"`. */
  current?: boolean | undefined;
}

/**
 * A page: an `a`, your router's link through `render` (`render={<Link href="?page=2" />}`), or
 * `render={<button type="button" />}` with an `onClick`. Its text is the page number.
 */
export function PaginationLink({ current, ref, ...props }: PaginationLinkProps): ReactElement {
  const control = useControl("link", props);
  return useRender({
    defaultTagName: "a",
    render: control.render,
    ref,
    props: mergeProps<"a">(control.props, current ? { "aria-current": "page" as const } : {}),
  });
}

export interface PaginationStepProps extends Omit<ControlProps, "children"> {
  /**
   * The text, in the page's language. With `iconOnly` it is the accessible name instead.
   * @default "Previous" or "Next"
   */
  label?: string | undefined;
  /** Only the chevron, in a square; `label` names it. */
  iconOnly?: boolean | undefined;
}

function useStep(
  direction: "previous" | "next",
  { label, iconOnly, ref, ...props }: PaginationStepProps,
): ReactElement {
  const control = useControl(direction, props);
  const name = label ?? (direction === "previous" ? "Previous" : "Next");
  const side = direction === "previous" ? "start" : "end";
  const icon = (
    <span
      data-slot="pagination-icon"
      data-side={side}
      aria-hidden="true"
      className={paginationSlots.icon}
    >
      {glyph(direction)}
    </span>
  );
  const own = iconOnly
    ? { "aria-label": name, "data-icon-only": "", children: icon }
    : {
        children:
          side === "start" ? (
            <>
              {icon}
              {name}
            </>
          ) : (
            <>
              {name}
              {icon}
            </>
          ),
      };
  return useRender({
    defaultTagName: "a",
    render: control.render,
    ref,
    props: mergeProps<"a">(control.props, own),
  });
}

/** To the page before: a chevron and "Previous". Set `disabled` on the first page. */
export function PaginationPrevious(props: PaginationStepProps): ReactElement {
  return useStep("previous", props);
}

/** To the page after: "Next" and a chevron. Set `disabled` on the last page. */
export function PaginationNext(props: PaginationStepProps): ReactElement {
  return useStep("next", props);
}

export interface PaginationEllipsisProps
  extends Omit<useRender.ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/** Pages left out, as three dots the size of a page. Hidden from assistive technology. */
export function PaginationEllipsis({
  className,
  render,
  ref,
  children,
  ...props
}: PaginationEllipsisProps): ReactElement {
  const defaults = {
    "data-slot": "pagination-ellipsis",
    "aria-hidden": true,
    className: cn(paginationSlots.ellipsis, className),
    children: children ?? dots,
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export declare namespace PaginationRoot {
  type Props = PaginationRootProps;
}
export declare namespace PaginationList {
  type Props = PaginationListProps;
}
export declare namespace PaginationItem {
  type Props = PaginationItemProps;
}
export declare namespace PaginationLink {
  type Props = PaginationLinkProps;
}
export declare namespace PaginationPrevious {
  type Props = PaginationStepProps;
}
export declare namespace PaginationNext {
  type Props = PaginationStepProps;
}
export declare namespace PaginationEllipsis {
  type Props = PaginationEllipsisProps;
}
