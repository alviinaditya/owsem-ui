// Generated from components/event-calendar by scripts/build-tailwind.ts; do not edit.
// One-off motion, by the Web Animations API: events fall in as drops, drip away, slide to make
// room, land with a plop, and the "+N more" list pours out of its button. Nothing here runs at
// rest. With reduced motion, arrivals and leavings fade and the rest do not move.

import { prefersReducedMotion } from "../lib/reduced-motion";

/** The size of an event as a drop. */
export const DROP = 10;

/** How much the theme asks motion to move; 0 moves nothing. */
export const motionScale = (el: Element): number => {
  const value = Number.parseFloat(getComputedStyle(el).getPropertyValue("--ow-motion-scale"));
  return Number.isFinite(value) ? value : 1;
};

export const reduced = (el: Element): boolean => prefersReducedMotion() || motionScale(el) === 0;

/** The flash of the tone on a drop: it is on the ::after, so the drop does not show its text. */
function cover(el: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions): void {
  if (!("pseudoElement" in KeyframeEffect.prototype)) return;
  el.animate(frames, { ...options, pseudoElement: "::after" });
}

interface Clips {
  full: string;
  drop: string;
  splat: string;
  speck: string;
}

/** A chip's clip paths: whole, a drop at its start, the drop squashed, and a speck. */
function clips(el: HTMLElement): Clips {
  const h = el.offsetHeight;
  const rtl = getComputedStyle(el).direction === "rtl";
  const side = (top: number, far: string, bottom: number, near: number, round: number) =>
    rtl
      ? `inset(${top}px ${near}px ${bottom}px ${far} round ${round}px)`
      : `inset(${top}px ${far} ${bottom}px ${near}px round ${round}px)`;
  const mid = (h - DROP) / 2;
  const radius = getComputedStyle(el).borderTopLeftRadius;
  return {
    full: `inset(0px 0px 0px 0px round ${radius})`,
    drop: side(mid, `calc(100% - ${DROP + 6}px)`, mid, 6, DROP / 2),
    splat: side(mid + 2, `calc(100% - ${DROP + 10}px)`, mid - 1, 4, DROP / 2),
    speck: side(h / 2 - 2, "calc(100% - 15px)", h / 2 - 2, 11, 2),
  };
}

/** It falls 14px as a dot, then spreads into the chip. */
export function enter(el: HTMLElement, delay = 0): void {
  if (reduced(el)) {
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay, fill: "backwards" });
    return;
  }
  const { full, drop, splat } = clips(el);
  const fall = 14 * motionScale(el);
  cover(el, [{ opacity: 1 }, { opacity: 1, offset: 0.4, easing: "ease-out" }, { opacity: 0 }], {
    duration: 620,
    delay,
    fill: "backwards",
  });
  el.animate(
    [
      {
        clipPath: drop,
        transform: `translateY(${-fall}px)`,
        opacity: 0,
        easing: "cubic-bezier(.55,0,.9,.55)",
      },
      {
        clipPath: drop,
        transform: "translateY(0px)",
        opacity: 1,
        offset: 0.3,
        easing: "cubic-bezier(.3,.6,.5,1)",
      },
      {
        clipPath: splat,
        transform: "translateY(0px)",
        opacity: 1,
        offset: 0.38,
        easing: "cubic-bezier(.2,.8,.3,1)",
      },
      { clipPath: full, transform: "none", opacity: 1 },
    ],
    { duration: 620, delay, fill: "backwards" },
  );
}

/** It shrinks back into a drop and drips away, while the day closes up under it. */
export function leave(el: HTMLElement, done: () => void): void {
  if (reduced(el)) {
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" }).onfinish =
      done;
    return;
  }
  const { full, drop, speck } = clips(el);
  const height = `${el.offsetHeight}px`;
  const gap = getComputedStyle(el).marginBottom;
  cover(el, [{ opacity: 0, easing: "ease-in" }, { opacity: 1, offset: 0.3 }, { opacity: 1 }], {
    duration: 560,
    fill: "forwards",
  });
  el.animate(
    [
      {
        clipPath: full,
        transform: "none",
        opacity: 1,
        height,
        marginBottom: gap,
        easing: "cubic-bezier(.6,0,.8,.4)",
      },
      {
        clipPath: drop,
        transform: "none",
        opacity: 1,
        height,
        marginBottom: gap,
        offset: 0.42,
        easing: "cubic-bezier(.5,0,.9,.6)",
      },
      {
        clipPath: speck,
        transform: `translateY(${12 * motionScale(el)}px)`,
        opacity: 0,
        height: "0px",
        marginBottom: "0px",
      },
    ],
    { duration: 560, fill: "forwards" },
  ).onfinish = done;
}

/** Slides an event from where it was (FLIP). */
export function flip(el: HTMLElement, dx: number, dy: number): void {
  if (reduced(el) || (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5)) return;
  el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], {
    duration: 420,
    easing: "cubic-bezier(.3,1.25,.5,1)",
  });
}

/** Squashed along the way it came, the faster the more, then a bounce. */
export function plop(el: HTMLElement, vx: number, vy: number): void {
  if (reduced(el)) return;
  const speed = Math.min(1, Math.hypot(vx, vy) / 1600);
  const k = motionScale(el);
  const along = 1 - (0.22 * speed + 0.06) * k;
  const across = 1 + (0.14 * speed + 0.04) * k;
  const [sx, sy] = Math.abs(vx) > Math.abs(vy) ? [along, across] : [across, along];
  el.animate(
    [
      { transform: `scale(${sx},${sy})`, offset: 0, easing: "cubic-bezier(.3,0,.4,1)" },
      {
        transform: `scale(${2 - sx * 0.96},${2 - sy * 0.96})`,
        offset: 0.35,
        easing: "cubic-bezier(.4,0,.5,1)",
      },
      { transform: "scale(1,1)" },
    ],
    { duration: 380 },
  );
}

/** The "+N more" button takes in an event that lands behind it. */
export function bounce(el: HTMLElement): void {
  if (reduced(el)) return;
  el.animate(
    [{ transform: "scale(1.25)" }, { transform: "scale(.92)", offset: 0.4 }, { transform: "none" }],
    { duration: 360 },
  );
}

/** The panel's clip paths from the dot at its button to the whole of it. */
function pourClips(panel: HTMLElement, button: Element) {
  const p = panel.getBoundingClientRect();
  const b = button.getBoundingClientRect();
  const rtl = getComputedStyle(button).direction === "rtl";
  const near = Math.min(14, b.width / 2);
  const x = (rtl ? b.right - near : b.left + near) - p.left;
  const y = b.top + b.height / 2 - p.top;
  const r = 7;
  const box = (top: number, right: number, bottom: number, left: number, round: number) =>
    `inset(${top.toFixed(1)}px ${right.toFixed(1)}px ${bottom.toFixed(1)}px ${left.toFixed(1)}px round ${round}px)`;
  const radius = getComputedStyle(panel).borderTopLeftRadius;
  const grow = rtl ? { left: 30, right: 8 } : { left: 8, right: 30 };
  return {
    dot: box(y - r, p.width - x - r, p.height - y - r, x - r, r),
    swell: box(y - r, p.width - x - r - grow.right, p.height - y - r - 26, x - r - grow.left, 12),
    // Past its edges, so its shadow comes and goes with it.
    full: `inset(-48px -48px -48px -48px round ${radius})`,
  };
}

/** Pours the panel out of its button. */
export function pourOut(panel: HTMLElement, button: Element): void {
  const { dot, swell, full } = pourClips(panel, button);
  panel.animate(
    [
      { clipPath: dot, offset: 0, easing: "cubic-bezier(.5,0,.6,1)" },
      { clipPath: swell, offset: 0.28, easing: "cubic-bezier(.2,.9,.25,1.05)" },
      { clipPath: full },
    ],
    { duration: 480 },
  );
}

/** Pours it back in; it stays a dot until the panel goes. */
export function pourIn(panel: HTMLElement, button: Element): Animation {
  const { dot, full } = pourClips(panel, button);
  return panel.animate(
    [{ clipPath: full, easing: "cubic-bezier(.6,0,.8,.6)" }, { clipPath: dot }],
    { duration: 300, fill: "forwards" },
  );
}
