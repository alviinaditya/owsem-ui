"use client";

import { type PointerEvent, useRef } from "react";

/** How far a letter hears the pointer, and how far it leans away from it, in em. */
const REACH = 1.5;
const LEAN = 0.16;

/**
 * The slogan, acted out by its own letters: "Stay calm." never moves, and the letters under it step
 * aside for the pointer and settle back. Transforms set on pointer events, so nothing runs in
 * between. Read as one plain sentence by assistive technology.
 */
export function HeroTitle({
  calm,
  look,
  owsem,
}: {
  calm: string;
  look: string;
  /** The brand's own word, in the accent. */
  owsem: string;
}) {
  const line = useRef<HTMLSpanElement>(null);
  const letters = () => line.current?.querySelectorAll<HTMLElement>("[data-letter]") ?? [];

  const lean = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const size = Number.parseFloat(getComputedStyle(event.currentTarget).fontSize);
    // Read every box first, then write: offsets ignore the transforms already on the letters.
    const origin = line.current?.getBoundingClientRect();
    if (!origin) return;
    const moved = [...letters()].map((el) => {
      const x = origin.left + el.offsetLeft + el.offsetWidth / 2 - event.clientX;
      const y = origin.top + el.offsetTop + el.offsetHeight / 2 - event.clientY;
      const distance = Math.hypot(x, y) || 1;
      const force = Math.max(0, 1 - distance / (REACH * size)) ** 2;
      return { el, force, x: x / distance, y: y / distance };
    });
    for (const { el, force, x, y } of moved) {
      el.style.transform = force
        ? `translate(${x * force * LEAN}em, ${y * force * LEAN * 1.6}em) rotate(${x * force * 14}deg)`
        : "";
    }
  };
  const settle = () => {
    for (const el of letters()) el.style.transform = "";
  };

  return (
    <h1 className="lp-title" lang="en" onPointerMove={lean} onPointerLeave={settle}>
      <span className="visually-hidden">{`${calm} ${look} ${owsem}`}</span>
      <span className="lp-title-calm" aria-hidden="true">
        {calm}
      </span>
      <span ref={line} className="lp-title-look" aria-hidden="true">
        {[look, owsem].map((word) => (
          <span key={word} className="lp-word" data-brand={word === owsem ? "" : undefined}>
            {[...word].map((letter, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: letters are positional
              <span key={i} data-letter="">
                {letter}
              </span>
            ))}
          </span>
        ))}
      </span>
    </h1>
  );
}
