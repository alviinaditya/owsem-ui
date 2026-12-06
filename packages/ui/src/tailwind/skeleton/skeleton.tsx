// Generated from components/skeleton by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { CSSProperties, ReactElement } from "react";
import { cn } from "../lib/cn";
import { type SkeletonVariantProps, skeletonSlots, skeletonVariants } from "./skeleton-variants";

export interface SkeletonProps
  extends Omit<useRender.ComponentProps<"span">, "className" | "children">,
    SkeletonVariantProps {
  className?: string | undefined;
  /** How many lines a `text` Skeleton draws; the last of several is shorter. @default 1 */
  lines?: number | undefined;
  /** The inline size: a number of pixels or any CSS length. A `circle` given only this is round. */
  width?: number | string | undefined;
  /** The block size: a number of pixels or any CSS length. A `text` Skeleton takes its lines'. */
  height?: number | string | undefined;
}

/**
 * A placeholder in the shape of content that is still loading, so the layout is in place before
 * the data arrives. A tint of the text color that pulses gently, and holds still when motion is
 * reduced. Hidden from assistive technology: mark the region that loads with `aria-busy`, and say
 * that it is loading in a status text.
 */
export function Skeleton({
  variant = "rect",
  lines = 1,
  width,
  height,
  className,
  style,
  render,
  ref,
  ...props
}: SkeletonProps): ReactElement {
  // A circle given one side takes it for both, so it stays round.
  const round = variant === "circle";
  const inline = width ?? (round ? height : undefined);
  const block = height ?? (round ? width : undefined);
  const size: CSSProperties = {};
  if (inline !== undefined) size.inlineSize = inline;
  if (block !== undefined) size.blockSize = block;
  const count = variant === "text" ? Math.max(1, Math.floor(lines)) : 0;
  const keys = Array.from({ length: count }, (_, line) => `line-${line}`);
  const defaults = {
    "data-slot": "skeleton",
    "data-variant": variant,
    "aria-hidden": true,
    className: cn(skeletonVariants({ variant }), className),
    style: style === undefined ? size : { ...size, ...style },
    children:
      variant === "text"
        ? keys.map((key) => (
            <span key={key} data-slot="skeleton-line" className={skeletonSlots.line} />
          ))
        : undefined,
  };
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(defaults, props),
  });
}

export declare namespace Skeleton {
  type Props = SkeletonProps;
}
