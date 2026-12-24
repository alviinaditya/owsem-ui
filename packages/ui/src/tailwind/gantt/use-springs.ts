// Generated from components/gantt by scripts/build-tailwind.ts; do not edit.
import { useRef, useState } from "react";
import { prefersReducedMotion } from "../lib/reduced-motion";
import { useBeforePaint } from "../lib/use-before-paint";

// Critically damped, close to the glide spring.
const K = 420;
const C = 41;
// Days, or a part of an open group: well under a pixel.
const NEAR = 0.004;

interface Spring {
  p: number;
  v: number;
}

/**
 * The numbers the chart draws, each on a spring toward its target. A new key, one `instant` says,
 * and reduced motion take the target at once. The loop runs only while something is moving.
 */
export function useSprings(
  targets: ReadonlyMap<string, number>,
  instant: (key: string) => boolean,
): (key: string) => number {
  const springs = useRef(new Map<string, Spring>());
  const latest = useRef(targets);
  const [, setFrame] = useState(0);
  const frame = useRef(0);

  useBeforePaint(() => {
    latest.current = targets;
    const still = prefersReducedMotion();
    let moving = false;
    let snapped = false;
    for (const [key, to] of targets) {
      const spring = springs.current.get(key);
      if (!spring || instant(key)) springs.current.set(key, { p: to, v: 0 });
      else if (still && spring.p !== to) {
        springs.current.set(key, { p: to, v: 0 });
        snapped = true;
      } else if (spring.p !== to) moving = true;
    }
    for (const key of springs.current.keys()) {
      if (!targets.has(key)) springs.current.delete(key);
    }
    // The render showed the old places: draw the new ones.
    if (snapped) setFrame((n) => n + 1);
    if (!moving || frame.current) return;
    let last: number | undefined;
    const step = (now: number) => {
      // The first frame counts as one at 60 Hz; a stalled one is cut short.
      const dt = Math.min(0.05, last === undefined ? 1 / 60 : (now - last) / 1000);
      last = now;
      let busy = false;
      // Steps of at most 6 ms keep the spring stable on a slow frame.
      const steps = Math.max(1, Math.ceil(dt / 0.006));
      for (const [key, spring] of springs.current) {
        const to = latest.current.get(key);
        if (to === undefined || (spring.p === to && spring.v === 0)) continue;
        for (let i = 0; i < steps; i++) {
          spring.v += ((to - spring.p) * K - spring.v * C) * (dt / steps);
          spring.p += spring.v * (dt / steps);
        }
        if (Math.abs(spring.p - to) < NEAR && Math.abs(spring.v) < NEAR * 20) {
          spring.p = to;
          spring.v = 0;
        } else busy = true;
      }
      frame.current = busy ? requestAnimationFrame(step) : 0;
      setFrame((n) => n + 1);
    };
    frame.current = requestAnimationFrame(step);
  });

  useBeforePaint(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );

  return (key) => {
    const to = targets.get(key) ?? 0;
    return instant(key) ? to : (springs.current.get(key)?.p ?? to);
  };
}
