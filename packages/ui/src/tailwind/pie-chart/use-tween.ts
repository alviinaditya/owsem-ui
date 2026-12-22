// Generated from components/pie-chart by scripts/build-tailwind.ts; do not edit.
import { useRef, useState } from "react";
import { prefersReducedMotion } from "../lib/reduced-motion";
import { useBeforePaint } from "../lib/use-before-paint";

const DURATION = 420;

/**
 * The numbers the slices draw, moving to `target` when it changes. A script, since not every
 * browser can transition a path. It runs only while the values differ: nothing at rest. Another
 * count of values, or reduced motion, takes the new ones at once.
 */
export function useTween(target: readonly number[]): readonly number[] {
  const [shown, setShown] = useState(target);
  const current = useRef(target);
  const key = target.join();

  // `key` stands for the target's values, a new array on every render.
  useBeforePaint(() => {
    const to = target;
    const from = current.current;
    const set = (values: readonly number[]) => {
      current.current = values;
      setShown(values);
    };
    if (from.length !== to.length || prefersReducedMotion()) {
      set(to);
      return;
    }
    if (from.join() === key) return;
    let start: number | undefined;
    let frame = requestAnimationFrame(function step(now) {
      start ??= now;
      const t = Math.min(1, (now - start) / DURATION);
      const eased = 1 - (1 - t) ** 4;
      set(
        t === 1
          ? to
          : to.map((value, i) => (from[i] as number) + (value - (from[i] as number)) * eased),
      );
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return shown.length === target.length ? shown : target;
}
