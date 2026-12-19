// Generated from core/style-vars.ts by scripts/build-tailwind.ts; do not edit.
import type { CSSProperties } from "react";

/**
 * What in a `style` also sizes or colors the box around an input: custom properties and font size.
 * Base UI's function form has no state to read here, so it gives nothing.
 */
export function styleVars(
  style: CSSProperties | ((state: never) => CSSProperties | undefined) | undefined,
): CSSProperties | undefined {
  if (typeof style !== "object") return undefined;
  return Object.fromEntries(
    Object.entries(style).filter(([key]) => key.startsWith("--") || key === "fontSize"),
  );
}
