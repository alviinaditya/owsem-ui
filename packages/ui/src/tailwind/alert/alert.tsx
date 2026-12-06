// Generated from components/alert by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { createContext, type ReactElement, type ReactNode, useContext } from "react";
import { cn } from "../lib/cn";
import {
  type AlertTone,
  type AlertVariantProps,
  alertSlots,
  alertVariants,
} from "./alert-variants";

// The tone a Root gives its Icon.
const ToneContext = createContext<AlertTone>("neutral");

// Lucide icons (ISC): info, circle-check, triangle-alert, octagon-alert. Each tone has its own
// shape, so the tone is never told by color alone.
const ICONS: Record<AlertTone, ReactNode> = {
  neutral: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </>
  ),
  accent: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </>
  ),
  good: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  warning: (
    <>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </>
  ),
  critical: (
    <>
      <path d="M12 16h.01" />
      <path d="M12 8v4" />
      <path d="M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z" />
    </>
  ),
};

export interface AlertRootProps
  extends Omit<useRender.ComponentProps<"div">, "className">,
    AlertVariantProps {
  className?: string | undefined;
}

/**
 * An inline message: a flat tint of its tone with an icon, a title, a description, and actions.
 * A critical one is `role="alert"`, read out at once; the others are `role="status"`. Pass `role`
 * to choose another, such as `note` for a message that never changes.
 */
export function AlertRoot({
  size = "md",
  tone = "neutral",
  className,
  render,
  ref,
  ...props
}: AlertRootProps): ReactElement {
  const defaults = {
    "data-slot": "alert",
    role: tone === "critical" ? "alert" : "status",
    className: cn(alertVariants({ size, tone }), className),
    "data-size": size,
    "data-tone": tone,
  };
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
  return <ToneContext value={tone}>{element}</ToneContext>;
}

export interface AlertIconProps extends Omit<useRender.ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/** The tone's icon, at the start of the first line. Children replace it. Hidden from screen readers. */
export function AlertIcon({
  className,
  children,
  render,
  ref,
  ...props
}: AlertIconProps): ReactElement {
  const tone = useContext(ToneContext);
  const defaults = {
    "data-slot": "alert-icon",
    "aria-hidden": true,
    className: cn(alertSlots.icon, className),
    children: children ?? (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {ICONS[tone]}
      </svg>
    ),
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export interface AlertTitleProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** What happened, in a line or two. Render it as a heading where the page needs one. */
export function AlertTitle({ className, render, ref, ...props }: AlertTitleProps): ReactElement {
  const defaults = { "data-slot": "alert-title", className: cn(alertSlots.title, className) };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export interface AlertDescriptionProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** The detail under the title, or the whole message without one. It may hold paragraphs. */
export function AlertDescription({
  className,
  render,
  ref,
  ...props
}: AlertDescriptionProps): ReactElement {
  const defaults = {
    "data-slot": "alert-description",
    className: cn(alertSlots.description, className),
  };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export interface AlertActionsProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** Buttons or links under the text, in a wrapping row: a retry, a fix, or a dismiss. */
export function AlertActions({
  className,
  render,
  ref,
  ...props
}: AlertActionsProps): ReactElement {
  const defaults = { "data-slot": "alert-actions", className: cn(alertSlots.actions, className) };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaults, props),
  });
}

export declare namespace AlertRoot {
  type Props = AlertRootProps;
}

export declare namespace AlertIcon {
  type Props = AlertIconProps;
}

export declare namespace AlertTitle {
  type Props = AlertTitleProps;
}

export declare namespace AlertDescription {
  type Props = AlertDescriptionProps;
}

export declare namespace AlertActions {
  type Props = AlertActionsProps;
}
