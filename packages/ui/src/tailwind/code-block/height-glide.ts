// Generated from components/code-block by scripts/build-tailwind.ts; do not edit.
/**
 * The block's height between two snippets. Switching tabs swaps the panel at once, and a block of
 * another height would make everything under it jump. Instead the block's height eases from the
 * old to the new on the glide spring, as a CSS transition on `[data-gliding]` (code-block.css):
 * this script only pins the two sizes, one after the other, and lets go when the transition ends.
 * It is clipped while it moves, and the new code fades in. Text is never scaled. Nothing runs on
 * the first render, with reduced motion (the fade stays), or when the motion scale is 0.
 */

import { prefersReducedMotion } from "../lib/reduced-motion";

export interface HeightGlide {
  /** Call after the DOM shows the new snippet, before paint. */
  change(): void;
  destroy(): void;
}

const FADE_MS = 180;
const RISE = 3;

// A browser names the transition of `block-size` by either property.
const isSize = (property: string) => property === "block-size" || property === "height";

const heightOf = (el: HTMLElement) => Number.parseFloat(getComputedStyle(el).height);

export function createHeightGlide(root: HTMLElement, shown: () => HTMLElement | null): HeightGlide {
  let settled = heightOf(root);
  let gliding = false;
  let fade: Animation | null = null;

  // Whether the block's size is on its way (a transition of its block size).
  const moving = () =>
    root.getAnimations().some((a) => a instanceof CSSTransition && isSize(a.transitionProperty));
  // Gives the height back to the layout.
  const release = () => {
    gliding = false;
    root.removeAttribute("data-gliding");
    root.style.removeProperty("--_height");
  };

  // The height at rest, for the next change to start from.
  const sizes = new ResizeObserver(() => {
    if (!gliding) settled = heightOf(root);
  });
  sizes.observe(root);
  // A transition that ended, or was cancelled with none after it, is the end of the glide.
  const end = (event: TransitionEvent) => {
    if (event.target !== root || !isSize(event.propertyName) || moving()) return;
    release();
    settled = heightOf(root);
  };
  root.addEventListener("transitionend", end);
  root.addEventListener("transitioncancel", end);

  return {
    change() {
      if (typeof root.animate !== "function") {
        settled = heightOf(root);
        return;
      }
      // Mid-glide it starts from where the height is; at rest, from the last one seen.
      const from = gliding ? heightOf(root) : settled;
      release();
      fade?.cancel();
      fade = null;
      const to = heightOf(root);
      settled = to;
      const style = getComputedStyle(root);
      const scale = Number.parseFloat(style.getPropertyValue("--ow-motion-scale"));
      const motion = Number.isFinite(scale) ? scale : 1;
      if (motion <= 0) return;
      const still = prefersReducedMotion();
      const next = shown();
      if (next) {
        const mine = next.animate(
          [
            { opacity: 0, transform: `translateY(${still ? 0 : RISE * motion}px)` },
            { opacity: 1, transform: "translateY(0)" },
          ],
          {
            duration: FADE_MS,
            easing: style.getPropertyValue("--ow-ease-out").trim() || "ease-out",
          },
        );
        fade = mine;
        mine.onfinish = mine.oncancel = () => {
          if (fade === mine) fade = null;
        };
      }
      if (still || Number.isNaN(from) || Math.abs(from - to) < 0.5) return;
      // Pinned at the old height first, then moved to the new, so the transition has a start.
      gliding = true;
      root.style.setProperty("--_height", `${from}px`);
      root.setAttribute("data-gliding", "");
      void root.offsetHeight;
      root.style.setProperty("--_height", `${to}px`);
      // Without a transition (a style that has none) there is nothing to wait for.
      if (!moving()) release();
    },
    destroy() {
      sizes.disconnect();
      root.removeEventListener("transitionend", end);
      root.removeEventListener("transitioncancel", end);
      release();
      fade?.cancel();
    },
  };
}
