// Generated from components/textarea by scripts/build-tailwind.ts; do not edit.
"use client";

import type { CSSProperties, ReactElement, Ref } from "react";
import { cn } from "../lib/cn";
import { Input, type InputProps } from "../input/input";
import { textareaSlots } from "./textarea-variants";

export interface TextareaProps
  extends Omit<InputProps, "ref" | "render" | "type" | "startIcon" | "endIcon"> {
  ref?: Ref<HTMLTextAreaElement> | undefined;
  /**
   * The fewest lines it shows, and its height before it has text. Also its `rows`, for browsers
   * that cannot size a field to its content. @default 3
   */
  minRows?: number | undefined;
  /** The most lines it grows to before it scrolls. @default no limit */
  maxRows?: number | undefined;
  /** The native `rows`. @default minRows */
  rows?: number | undefined;
  cols?: number | undefined;
  wrap?: "hard" | "soft" | "off" | undefined;
}

/**
 * Text over several lines: an Input that renders a `<textarea>`, so it looks, sizes, and validates
 * as one, inside a Field too. It grows with its text between `minRows` and `maxRows` lines where
 * the browser supports it, and the person can drag it taller.
 */
export function Textarea({
  minRows,
  maxRows,
  rows = minRows ?? 3,
  cols,
  wrap,
  className,
  style,
  ref,
  ...props
}: TextareaProps): ReactElement {
  const lines = {
    ...(minRows === undefined ? {} : { "--_min-rows": minRows }),
    ...(maxRows === undefined ? {} : { "--_max-rows": maxRows }),
  } as CSSProperties;
  return (
    <Input
      data-slot="textarea"
      {...props}
      ref={ref as Ref<HTMLInputElement>}
      render={<textarea rows={rows} cols={cols} wrap={wrap} />}
      className={cn(textareaSlots.root, className)}
      style={
        typeof style === "function"
          ? (state) => ({ ...lines, ...style(state) })
          : { ...lines, ...style }
      }
    />
  );
}

export declare namespace Textarea {
  type Props = TextareaProps;
  type State = Input.State;
  type ChangeEventDetails = Input.ChangeEventDetails;
}
