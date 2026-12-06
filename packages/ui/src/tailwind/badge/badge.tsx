// Generated from components/badge by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { StatusDot } from "../status-dot/status-dot";
import {
  type BadgeSize,
  type BadgeTone,
  type BadgeVariantProps,
  badgeVariants,
} from "./badge-variants";

export interface BadgeProps
  extends Omit<useRender.ComponentProps<"span">, "className">,
    BadgeVariantProps {
  className?: string | undefined;
  /**
   * A Status Dot before the text, in the badge's tone: `true` for a still dot, `"ping"` for a
   * live state, with a wave that stops when motion is reduced.
   */
  dot?: boolean | "ping" | undefined;
}

/**
 * A small pill label for a status or a category: a flat tint of its tone with text in the tone.
 * The text carries the meaning, so the tone is never the only signal. An icon (an `svg` child) or
 * a `dot` can lead it.
 */
export function Badge({
  size = "md",
  tone = "neutral",
  dot,
  className,
  render,
  ref,
  children,
  ...props
}: BadgeProps): ReactElement {
  const defaults = {
    "data-slot": "badge",
    "data-size": size,
    "data-tone": tone,
    className: cn(badgeVariants({ size, tone }), className),
    children: dot ? (
      <>
        <StatusDot tone={tone} size={size === "lg" ? "md" : "sm"} ping={dot === "ping"} />
        {children}
      </>
    ) : (
      children
    ),
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export declare namespace Badge {
  type Props = BadgeProps;
  type Size = BadgeSize;
  type Tone = BadgeTone;
}
