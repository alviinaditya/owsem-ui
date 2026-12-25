"use client";

import {
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { type PointerEvent, useEffect, useRef } from "react";

const WIDTH = 1000;
const HEIGHT = 220;
const POINTS = 90;

/** The swell at `at` (0 to 1 along the line): no energy, no swell. */
const swell = (at: number, phase: number, energy: number) =>
  energy *
  Math.sin(at * Math.PI) ** 0.6 *
  (Math.sin(at * 11 + phase) * 46 + Math.sin(at * 23 - phase * 1.7) * 22);

/**
 * A sentence afloat on a line. The visitor's own scrolling and pointer are the only weather: they
 * raise the swell, and once they stop it lies flat and nothing runs.
 */
export function Still({ text }: { text: string }) {
  const box = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const speed = useVelocity(scrollY);
  const wind = useMotionValue(0);
  const push = useTransform([speed, wind], ([scroll = 0, pointer = 0]: number[]) =>
    Math.min(1, Math.abs(scroll) / 1600 + pointer),
  );
  const energy = useSpring(push, { stiffness: 60, damping: 13, restDelta: 0.002 });

  useEffect(() => {
    if (reduced) return;
    const letters = [...(box.current?.querySelectorAll<HTMLElement>("[data-letter]") ?? [])];
    let phase = 0;
    const draw = (force: number) => {
      // Moves on only while there is energy to move it.
      phase += 0.035 + Math.abs(force) * 0.1;
      let d = "";
      for (let i = 0; i <= POINTS; i++) {
        const y = HEIGHT / 2 + swell(i / POINTS, phase, force);
        d += `${i ? "L" : "M"}${((i * WIDTH) / POINTS).toFixed(1)} ${y.toFixed(1)}`;
      }
      line.current?.setAttribute("d", d);
      const wide = box.current?.offsetWidth ?? 1;
      const places = letters.map((el) => (el.offsetLeft + el.offsetWidth / 2) / wide);
      letters.forEach((el, i) => {
        const at = places[i] ?? 0;
        const y = swell(at, phase, force);
        const slope = swell(at + 0.01, phase, force) - y;
        el.style.transform = y
          ? `translateY(${y.toFixed(1)}px) rotate(${slope.toFixed(2)}deg)`
          : "";
      });
    };
    return energy.on("change", draw);
  }, [energy, reduced]);

  const last = useRef(0);
  const blow = (event: PointerEvent) => {
    const by = Math.hypot(event.movementX, event.movementY);
    wind.set(Math.min(0.7, by / 40));
    window.clearTimeout(last.current);
    last.current = window.setTimeout(() => wind.set(0), 80);
  };
  useEffect(() => () => window.clearTimeout(last.current), []);

  return (
    <div ref={box} className="lp-still" onPointerMove={blow}>
      <h2>
        <span className="visually-hidden">{text}</span>
        <span className="lp-still-words" aria-hidden="true">
          {text.split(" ").map((word, w) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: words are positional
            <span key={w} className="lp-still-word">
              {[...word].map((letter, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: letters are positional
                <span key={i} data-letter="">
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </span>
      </h2>
      <svg
        className="lp-still-line"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path ref={line} d={`M0 ${HEIGHT / 2}L${WIDTH} ${HEIGHT / 2}`} />
      </svg>
    </div>
  );
}
