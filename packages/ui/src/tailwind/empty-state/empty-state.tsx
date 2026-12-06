// Generated from components/empty-state by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import {
  type EmptyStateVariantProps,
  emptyStateSlots,
  emptyStateVariants,
} from "./empty-state-variants";

export interface EmptyStateRootProps
  extends Omit<useRender.ComponentProps<"div">, "className">,
    EmptyStateVariantProps {
  className?: string | undefined;
}

/**
 * A centered block for a place with nothing in it yet, nothing found, or a load that failed: an
 * Icon, a Title, a Description, and Actions, on a faint tint of the text color. The critical tone
 * is an alert unless you give it another `role`; give `role="status"` to one that should be
 * announced when it appears.
 */
export function EmptyStateRoot({
  size = "md",
  tone = "default",
  className,
  render,
  ref,
  ...props
}: EmptyStateRootProps): ReactElement {
  const defaults = {
    "data-slot": "empty-state",
    role: tone === "critical" ? "alert" : undefined,
    className: cn(emptyStateVariants({ size, tone }), className),
    "data-size": size,
    "data-tone": tone,
  };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export interface EmptyStateIconProps extends Omit<useRender.ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/** A tinted tile holding an `svg`. It is decoration, hidden from screen readers. */
export function EmptyStateIcon({
  className,
  render,
  ref,
  ...props
}: EmptyStateIconProps): ReactElement {
  const defaults = {
    "data-slot": "empty-state-icon",
    "aria-hidden": true,
    className: cn(emptyStateSlots.icon, className),
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export interface EmptyStateTitleProps extends Omit<useRender.ComponentProps<"p">, "className"> {
  className?: string | undefined;
}

/** What is missing, in a few words. A `p`; render a heading when it names the page. */
export function EmptyStateTitle({
  className,
  render,
  ref,
  ...props
}: EmptyStateTitleProps): ReactElement {
  const defaults = {
    "data-slot": "empty-state-title",
    className: cn(emptyStateSlots.title, className),
  };
  return useRender({
    defaultTagName: "p",
    render,
    ref,
    props: mergeProps<"p">(defaults, props),
  });
}

export interface EmptyStateDescriptionProps
  extends Omit<useRender.ComponentProps<"p">, "className"> {
  className?: string | undefined;
}

/** Why it is empty, or what to do next, in the muted color. */
export function EmptyStateDescription({
  className,
  render,
  ref,
  ...props
}: EmptyStateDescriptionProps): ReactElement {
  const defaults = {
    "data-slot": "empty-state-description",
    className: cn(emptyStateSlots.description, className),
  };
  return useRender({
    defaultTagName: "p",
    render,
    ref,
    props: mergeProps<"p">(defaults, props),
  });
}

export interface EmptyStateActionsProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** One or two buttons or links, centered in a row that wraps. */
export function EmptyStateActions({
  className,
  render,
  ref,
  ...props
}: EmptyStateActionsProps): ReactElement {
  const defaults = {
    "data-slot": "empty-state-actions",
    className: cn(emptyStateSlots.actions, className),
  };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export declare namespace EmptyStateRoot {
  type Props = EmptyStateRootProps;
}

export declare namespace EmptyStateIcon {
  type Props = EmptyStateIconProps;
}

export declare namespace EmptyStateTitle {
  type Props = EmptyStateTitleProps;
}

export declare namespace EmptyStateDescription {
  type Props = EmptyStateDescriptionProps;
}

export declare namespace EmptyStateActions {
  type Props = EmptyStateActionsProps;
}
