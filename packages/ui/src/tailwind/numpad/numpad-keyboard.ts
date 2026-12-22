// Generated from components/numpad by scripts/build-tailwind.ts; do not edit.
import type { NumpadAction } from "./numpad-value";

/** The parts of a key event the keypad reads; both React's and the DOM's event fit. */
export interface NumpadKeyboardEvent {
  key: string;
  target: EventTarget | null;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
  preventDefault(): void;
  stopPropagation(): void;
}

export interface NumpadStroke {
  action: NumpadAction;
  /** The `data-key` of the on-screen key that does the same. */
  key: string;
}

/** What a physical key does, or null for a key the keypad leaves alone. */
export function strokeOf(event: NumpadKeyboardEvent): NumpadStroke | null {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return null;
  // Typing in a field, inside the Root or anywhere on the page, is that field's.
  const target = event.target as HTMLElement | null;
  if (
    target?.closest?.("input, textarea, select, [contenteditable]:not([contenteditable=false])")
  ) {
    return null;
  }
  const { key } = event;
  if (/^\d$/.test(key)) return { action: { type: "digit", digits: key }, key };
  if (key === "Backspace") return { action: { type: "delete" }, key: "backspace" };
  if (key === "Delete" || key === "Escape") return { action: { type: "clear" }, key: "clear" };
  if (key === "," || key === ".") return { action: { type: "decimal" }, key: "decimal" };
  return null;
}

/** Shows a key held until the physical key comes up, or the window loses focus. */
export function hold(key: HTMLElement): void {
  key.setAttribute("data-held", "");
  const release = () => {
    key.removeAttribute("data-held");
    window.removeEventListener("keyup", release, true);
    window.removeEventListener("blur", release);
  };
  window.addEventListener("keyup", release, true);
  window.addEventListener("blur", release);
}

/**
 * The key the arrow keys, Home, and End go to from `from`: read from where the keys are drawn, so
 * any number of columns works, and left is left in a right-to-left page too.
 */
export function neighbour(
  keys: readonly HTMLElement[],
  from: HTMLElement,
  key: string,
): HTMLElement | null {
  if (key === "Home") return keys[0] ?? null;
  if (key === "End") return keys.at(-1) ?? null;
  const at = from.getBoundingClientRect();
  const x = (rect: DOMRect) => rect.x + rect.width / 2;
  const y = (rect: DOMRect) => rect.y + rect.height / 2;
  const others = keys.filter((el) => el !== from).map((el) => [el, el.getBoundingClientRect()]);
  const found = (others as [HTMLElement, DOMRect][]).filter(([, rect]) => {
    // Either one's middle within the other: a key that spans rows is in each of them.
    const sameRow =
      (y(rect) > at.top && y(rect) < at.bottom) || (y(at) > rect.top && y(at) < rect.bottom);
    if (key === "ArrowLeft") return sameRow && x(rect) < x(at);
    if (key === "ArrowRight") return sameRow && x(rect) > x(at);
    if (key === "ArrowUp") return y(rect) < at.top;
    return y(rect) > at.bottom;
  });
  // The nearest row first, then the nearest column.
  const distance = (rect: DOMRect) =>
    Math.round(Math.abs(y(rect) - y(at))) * 10_000 + Math.abs(x(rect) - x(at));
  found.sort(([, a], [, b]) => distance(a) - distance(b));
  return found[0]?.[0] ?? null;
}
