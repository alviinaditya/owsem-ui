// Generated from core/overflow-track.ts by scripts/build-tailwind.ts; do not edit.
import { type RefObject, useEffect } from "react";
import { prefersReducedMotion } from "./reduced-motion";

/*
 * A row (or column) of items that scrolls inside its own track when they do not fit: Tabs' list and
 * Toggle Group. The component's CSS draws the fade and places the buttons (scroll-buttons.tsx).
 */

// A wheel that counts lines, not pixels.
const lines = (event: WheelEvent) => (event.deltaMode === 1 ? 16 : 1);

/**
 * Keeps the track's overflow honest: `data-overflow-start` and `-end` say which sides have more
 * items, a vertical wheel scrolls a horizontal track, and the item that turns `active` is brought
 * into view.
 */
function watchTrack(el: HTMLElement, vertical: boolean, item: string, active: string): () => void {
  const on = `${item}[${active}]`;
  const rtl = () => getComputedStyle(el).direction === "rtl";

  const update = () => {
    const room = vertical ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth;
    // scrollLeft is negative in right-to-left writing.
    const at = Math.abs(vertical ? el.scrollTop : el.scrollLeft);
    el.toggleAttribute("data-overflow-start", at > 1);
    el.toggleAttribute("data-overflow-end", room - at > 1);
  };

  // Moves only this track, never the page, so the first paint does not scroll it. The gap it
  // keeps to the edge is the track's scroll-padding.
  const reveal = (target: Element | null, smooth: boolean) => {
    if (!target) return;
    const box = el.getBoundingClientRect();
    const at = target.getBoundingClientRect();
    const style = getComputedStyle(el);
    const before = vertical
      ? at.top - box.top - Number.parseFloat(style.scrollPaddingTop)
      : at.left - box.left - Number.parseFloat(style.scrollPaddingLeft);
    const after = vertical
      ? box.bottom - at.bottom - Number.parseFloat(style.scrollPaddingBottom)
      : box.right - at.right - Number.parseFloat(style.scrollPaddingRight);
    const by = before < 0 ? before : after < 0 ? -after : 0;
    if (!by) return;
    const behavior = smooth && !prefersReducedMotion() ? "smooth" : "instant";
    el.scrollBy(vertical ? { top: by, behavior } : { left: by, behavior });
  };

  // A wheel turns a horizontal track; at its end the page gets the wheel back.
  const wheel = (event: WheelEvent) => {
    if (vertical || event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const room = el.scrollWidth - el.clientWidth;
    const flip = rtl() ? -1 : 1;
    const [min, max] = flip < 0 ? [-room, 0] : [0, room];
    const next = Math.min(max, Math.max(min, el.scrollLeft + event.deltaY * flip * lines(event)));
    if (room <= 0 || next === el.scrollLeft) return;
    event.preventDefault();
    el.scrollLeft = next;
  };

  const sizes = new ResizeObserver(update);
  const observe = () => {
    sizes.disconnect();
    sizes.observe(el);
    for (const one of el.querySelectorAll(item)) sizes.observe(one);
  };
  const changes = new MutationObserver((records) => {
    if (records.some((record) => record.type === "childList")) observe();
    // The one that turned on, not the first one on: several may be.
    const turned = records.find(
      (record) => record.attributeName === active && (record.target as Element).matches(on),
    );
    if (turned) reveal(turned.target as Element, true);
  });
  changes.observe(el, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: [active],
  });
  observe();
  update();
  reveal(el.querySelector(on), false);
  el.addEventListener("scroll", update, { passive: true });
  el.addEventListener("wheel", wheel, { passive: false });
  return () => {
    sizes.disconnect();
    changes.disconnect();
    el.removeEventListener("scroll", update);
    el.removeEventListener("wheel", wheel);
  };
}

/** Watches `track`, whose items match `item`; the ones on carry the `active` attribute. */
export function useOverflowTrack(
  track: RefObject<HTMLElement | null>,
  vertical: boolean,
  item: string,
  active: string,
): void {
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    return watchTrack(el, vertical, item, active);
  }, [track, vertical, item, active]);
}

/** An item the track's edge cuts comes in when it is clicked. */
export function bringIn(target: EventTarget, item: string): void {
  (target as Element).closest(item)?.scrollIntoView({ block: "nearest", inline: "nearest" });
}

/**
 * The same for an item the keyboard focuses: the browser leaves one half in view where it is. Only
 * for the keyboard: a press that moved the items would miss its click.
 */
export function bringFocusedIn(target: Element, item: string): void {
  if (target.matches(":focus-visible")) bringIn(target, item);
}
