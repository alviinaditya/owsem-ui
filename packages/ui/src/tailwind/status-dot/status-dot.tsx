// Generated from components/status-dot by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import {
  type StatusDotSize,
  type StatusDotTone,
  type StatusDotVariantProps,
  statusDotVariants,
} from "./status-dot-variants";

export interface StatusDotProps
  extends Omit<useRender.ComponentProps<"span">, "className" | "children">,
    StatusDotVariantProps {
  className?: string | undefined;
  /**
   * Names the dot when nothing beside it does: it becomes an image (`role="img"`) with this name.
   * Without it (or an `aria-label`), the dot is hidden from assistive technology.
   */
  label?: string | undefined;
}

/**
 * A small round dot in a tone, for a status: live, healthy, degraded, down. Decorative by default,
 * since the label beside it carries the meaning; give it a `label` when it stands alone. `ping`
 * adds a wave for a live state, which stops when motion is reduced.
 */
export function StatusDot({
  size = "md",
  tone = "neutral",
  ping,
  label,
  className,
  render,
  ref,
  ...props
}: StatusDotProps): ReactElement {
  const name = label ?? props["aria-label"];
  const defaults = {
    "data-slot": "status-dot",
    "data-size": size,
    "data-tone": tone,
    ...(name ? { role: "img", "aria-label": name } : { "aria-hidden": true }),
    className: cn(statusDotVariants({ size, tone, ping }), className),
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export declare namespace StatusDot {
  type Props = StatusDotProps;
  type Size = StatusDotSize;
  type Tone = StatusDotTone;
}
