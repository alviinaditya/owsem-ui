// Generated from components/breadcrumb by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { breadcrumbSlots } from "./breadcrumb-variants";

// Lucide icons (ISC): chevron-right, ellipsis.
const chevron = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m9 18 6-6-6-6" />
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

export interface BreadcrumbRootProps extends Omit<useRender.ComponentProps<"nav">, "className"> {
  className?: string | undefined;
}

/**
 * The trail: a `nav` landmark named "Breadcrumb". Pass your own `aria-label` in the page's
 * language.
 */
export function BreadcrumbRoot({
  className,
  render,
  ref,
  ...props
}: BreadcrumbRootProps): ReactElement {
  const defaults = {
    "data-slot": "breadcrumb",
    "aria-label": "Breadcrumb",
    className: cn(breadcrumbSlots.root, className),
  };
  return useRender({
    defaultTagName: "nav",
    render,
    ref,
    props: mergeProps<"nav">(defaults, props),
  });
}

export interface BreadcrumbListProps extends Omit<useRender.ComponentProps<"ol">, "className"> {
  className?: string | undefined;
}

/** The ordered list of crumbs, from the top of the site down to this page. */
export function BreadcrumbList({
  className,
  render,
  ref,
  ...props
}: BreadcrumbListProps): ReactElement {
  const defaults = {
    "data-slot": "breadcrumb-list",
    className: cn(breadcrumbSlots.list, className),
  };
  return useRender({
    defaultTagName: "ol",
    render,
    ref,
    props: mergeProps<"ol">(defaults, props),
  });
}

export interface BreadcrumbItemProps extends Omit<useRender.ComponentProps<"li">, "className"> {
  className?: string | undefined;
}

/** One crumb: holds a Link, the Page, or an Ellipsis. */
export function BreadcrumbItem({
  className,
  render,
  ref,
  ...props
}: BreadcrumbItemProps): ReactElement {
  const defaults = {
    "data-slot": "breadcrumb-item",
    className: cn(breadcrumbSlots.item, className),
  };
  return useRender({
    defaultTagName: "li",
    render,
    ref,
    props: mergeProps<"li">(defaults, props),
  });
}

export interface BreadcrumbLinkProps extends Omit<useRender.ComponentProps<"a">, "className"> {
  className?: string | undefined;
}

/**
 * A page above this one: an `a`, or your router's link through `render`
 * (`render={<Link href="/docs" />}`). A long label ends in an ellipsis.
 */
export function BreadcrumbLink({
  className,
  render,
  ref,
  ...props
}: BreadcrumbLinkProps): ReactElement {
  const defaults = {
    "data-slot": "breadcrumb-link",
    className: cn(breadcrumbSlots.link, className),
  };
  return useRender({
    defaultTagName: "a",
    render,
    ref,
    props: mergeProps<"a">(defaults, props),
  });
}

export interface BreadcrumbPageProps extends Omit<useRender.ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/** This page: the last crumb, in the text color, with `aria-current="page"`. Not a link. */
export function BreadcrumbPage({
  className,
  render,
  ref,
  ...props
}: BreadcrumbPageProps): ReactElement {
  const defaults = {
    "data-slot": "breadcrumb-page",
    "aria-current": "page" as const,
    className: cn(breadcrumbSlots.page, className),
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export interface BreadcrumbSeparatorProps
  extends Omit<useRender.ComponentProps<"li">, "className"> {
  className?: string | undefined;
}

/**
 * Between two crumbs: a chevron that points the other way in right-to-left writing, or your own
 * children. Hidden from assistive technology, which reads the list.
 */
export function BreadcrumbSeparator({
  className,
  render,
  ref,
  children,
  ...props
}: BreadcrumbSeparatorProps): ReactElement {
  const defaults = {
    "data-slot": "breadcrumb-separator",
    role: "presentation",
    "aria-hidden": true,
    className: cn(breadcrumbSlots.separator, className),
    children: children ?? chevron,
  };
  return useRender({
    defaultTagName: "li",
    render,
    ref,
    props: mergeProps<"li">(defaults, props),
  });
}

export interface BreadcrumbEllipsisProps
  extends Omit<useRender.ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/**
 * Crumbs left out, as three dots. To list them, make it a Menu's trigger
 * (`render={<Menu.Trigger />}`) and give it an `aria-label`; it then takes focus and a hover tint.
 */
export function BreadcrumbEllipsis({
  className,
  render,
  ref,
  children,
  ...props
}: BreadcrumbEllipsisProps): ReactElement {
  const defaults = {
    "data-slot": "breadcrumb-ellipsis",
    className: cn(breadcrumbSlots.ellipsis, className),
    children: children ?? dots,
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export declare namespace BreadcrumbRoot {
  type Props = BreadcrumbRootProps;
}
export declare namespace BreadcrumbList {
  type Props = BreadcrumbListProps;
}
export declare namespace BreadcrumbItem {
  type Props = BreadcrumbItemProps;
}
export declare namespace BreadcrumbLink {
  type Props = BreadcrumbLinkProps;
}
export declare namespace BreadcrumbPage {
  type Props = BreadcrumbPageProps;
}
export declare namespace BreadcrumbSeparator {
  type Props = BreadcrumbSeparatorProps;
}
export declare namespace BreadcrumbEllipsis {
  type Props = BreadcrumbEllipsisProps;
}
