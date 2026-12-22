/**
 * The examples picker when its examples do not fit, as Tabs' list does: `data-overflow-start` and
 * `-end` say which sides have more (the CSS fades them and shows a chevron there), a vertical wheel
 * scrolls it sideways, and the picked example is brought into view.
 */

const ITEM = "[aria-pressed]";

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// A wheel that counts lines, not pixels.
const lines = (event: WheelEvent) => (event.deltaMode === 1 ? 16 : 1);

/** Watches the picker's scroller; returns the cleanup. */
export function watchPicker(el: HTMLElement): () => void {
  const update = () => {
    const room = el.scrollWidth - el.clientWidth;
    el.toggleAttribute("data-overflow-start", el.scrollLeft > 1);
    el.toggleAttribute("data-overflow-end", room - el.scrollLeft > 1);
  };

  // Moves only the picker, never the page, so the first paint does not scroll it. The gap it keeps
  // to the edge is the picker's scroll-padding, as wide as the fade.
  const reveal = (smooth: boolean) => {
    const item = el.querySelector<HTMLElement>(`${ITEM}[aria-pressed="true"]`);
    if (!item) return;
    const box = el.getBoundingClientRect();
    const at = item.getBoundingClientRect();
    const style = getComputedStyle(el);
    const before = at.left - box.left - Number.parseFloat(style.scrollPaddingLeft);
    const after = box.right - at.right - Number.parseFloat(style.scrollPaddingRight);
    const by = before < 0 ? before : after < 0 ? -after : 0;
    if (by) el.scrollBy({ left: by, behavior: smooth && !reducedMotion() ? "smooth" : "instant" });
  };

  // A wheel turns the picker; at its end the page gets the wheel back.
  const wheel = (event: WheelEvent) => {
    if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const room = el.scrollWidth - el.clientWidth;
    const next = Math.min(room, Math.max(0, el.scrollLeft + event.deltaY * lines(event)));
    if (room <= 0 || next === el.scrollLeft) return;
    event.preventDefault();
    el.scrollLeft = next;
  };

  const sizes = new ResizeObserver(update);
  const observe = () => {
    sizes.disconnect();
    sizes.observe(el);
    for (const item of el.querySelectorAll(ITEM)) sizes.observe(item);
  };
  const changes = new MutationObserver((records) => {
    if (records.some((record) => record.type === "childList")) observe();
    if (records.some((record) => record.attributeName === "aria-pressed")) reveal(true);
  });
  changes.observe(el, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["aria-pressed"],
  });
  observe();
  update();
  reveal(false);
  el.addEventListener("scroll", update, { passive: true });
  el.addEventListener("wheel", wheel, { passive: false });
  return () => {
    sizes.disconnect();
    changes.disconnect();
    el.removeEventListener("scroll", update);
    el.removeEventListener("wheel", wheel);
  };
}

/** Scrolls the picker about a page: what shows, less one example, so the one at the edge stays. */
export function pagePicker(el: HTMLElement, toward: 1 | -1): void {
  const item = el.querySelector<HTMLElement>(ITEM);
  const by = Math.max(el.clientWidth / 2, el.clientWidth - (item?.offsetWidth ?? 0)) * toward;
  el.scrollBy({ left: by, behavior: reducedMotion() ? "instant" : "smooth" });
}
