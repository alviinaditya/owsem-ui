// Generated from core/goo.tsx by scripts/build-tailwind.ts; do not edit.
import type { ReactElement } from "react";

/**
 * The goo filter: a blur, then a hard alpha threshold, so shapes that come close fuse like a
 * liquid. The threshold sits at alpha 0.5, where a blurred straight edge lies, so a shape keeps
 * the size of its crisp twin. Draw only shapes in a goo layer, never text.
 */
export function GooFilter({ id, blur = 7 }: { id: string; blur?: number }): ReactElement {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        <filter
          id={id}
          x="-20%"
          y="-60%"
          width="140%"
          height="220%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur} />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -14.5" />
        </filter>
      </defs>
    </svg>
  );
}
