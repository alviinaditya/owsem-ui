// Generated from core/glyph.tsx by scripts/build-tailwind.ts; do not edit.
import type { ReactElement, ReactNode } from "react";

/** A Lucide icon's frame (ISC): a 24px grid, 2px round strokes in the text color. */
export function Glyph({
  children,
  className,
  "data-slot": slot,
}: {
  children: ReactNode;
  className?: string;
  "data-slot"?: string;
}): ReactElement {
  return (
    <svg
      data-slot={slot}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}
