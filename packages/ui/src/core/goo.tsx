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

/** A value on a spring: its position and its velocity. */
export interface Spring {
  p: number;
  v: number;
}

export const spring = (p = 0): Spring => ({ p, v: 0 });

/** Moves `s` toward `to` for `dt` seconds, with stiffness `k` and damping `c` (unit mass). */
export function stepSpring(s: Spring, to: number, k: number, c: number, dt: number): void {
  s.v += (-k * (s.p - to) - c * s.v) * dt;
  s.p += s.v * dt;
}

/** Whether `s` has come to rest at `to`, within `near` pixels. */
export const springAtRest = (s: Spring, to: number, near = 0.3): boolean =>
  Math.abs(s.p - to) < near && Math.abs(s.v) < near * 20;

/** Splits `dt` into steps of at most 6 ms, so stiff springs stay stable on a slow frame. */
export function substeps(dt: number, step: (h: number) => void): void {
  const n = Math.max(1, Math.ceil(dt / 0.006));
  for (let i = 0; i < n; i++) step(dt / n);
}
