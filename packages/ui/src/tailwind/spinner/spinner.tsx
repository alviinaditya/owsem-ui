// Generated from components/spinner by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { type SpinnerVariantProps, spinnerSlots, spinnerVariants } from "./spinner-variants";

export interface SpinnerProps
  extends Omit<useRender.ComponentProps<"span">, "className" | "children">,
    SpinnerVariantProps {
  className?: string | undefined;
  /** What a screen reader says, from a visually hidden text. Translate it. @default "Loading" */
  label?: string | undefined;
}

/**
 * Work in progress whose length is unknown: the ring a loading Button shows, in the current text
 * color, sized from the text around it or by `size`. It is a status region with a visually hidden
 * label; with `aria-hidden` it is decoration only, for when a text beside it says the same.
 */
export function Spinner({
  size,
  label = "Loading",
  className,
  render,
  ref,
  ...props
}: SpinnerProps): ReactElement {
  const hidden = props["aria-hidden"] === true || props["aria-hidden"] === "true";
  const defaults = {
    "data-slot": "spinner",
    "data-size": size,
    role: hidden ? undefined : "status",
    className: cn(spinnerVariants({ size }), className),
    children: (
      <>
        <svg
          data-slot="spinner-indicator"
          className={spinnerSlots.indicator}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" opacity="0.25" />
          <path d="M21 12a9 9 0 0 0-9-9" strokeLinecap="round" />
        </svg>
        {hidden ? null : (
          <span data-slot="spinner-label" className={spinnerSlots.label}>
            {label}
          </span>
        )}
      </>
    ),
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export declare namespace Spinner {
  type Props = SpinnerProps;
}
