// Generated from components/kanban by scripts/build-tailwind.ts; do not edit.
/** Finding the board's own elements by data-slot, never a nested board's, and never by class. */

const own = (id: string) => `[data-id="${CSS.escape(id)}"]`;

export const columnsOf = (row: Element): HTMLElement[] => [
  ...row.querySelectorAll<HTMLElement>(':scope > [data-slot="kanban-column"]'),
];

export const columnOf = (row: Element, id: string): HTMLElement | null =>
  row.querySelector(`:scope > [data-slot="kanban-column"]${own(id)}`);

const LIST = ':scope > [data-slot="kanban-content"] > [data-slot="kanban-list"]';

/** The cards a column shows now, the lifted one left out. */
export const cardsOf = (column: Element): HTMLElement[] => [
  ...(column
    .querySelector(LIST)
    ?.querySelectorAll<HTMLElement>(':scope > [data-slot="kanban-card"]') ?? []),
];

export const cardOf = (row: Element, id: string): HTMLElement | null =>
  row.querySelector(
    `:scope > * > * > [data-slot="kanban-list"] > [data-slot="kanban-card"]${own(id)}`,
  );

export const gapOf = (row: Element, key: number): HTMLElement | null =>
  row.querySelector(`:scope > * > * > [data-slot="kanban-list"] > [data-gap="${key}"]`);

export const originOf = (row: Element): HTMLElement | null =>
  row.querySelector(":scope > * > * > [data-slot=kanban-list] > [data-origin]");

export const isRtl = (el: Element): boolean => getComputedStyle(el).direction === "rtl";

/** The anchor's size: big enough to read the box's scale from, exactly. */
const ANCHOR = 100;

/** Where the board's own pixels sit on screen. */
export interface Frame {
  x: number;
  y: number;
  kx: number;
  ky: number;
}

/**
 * A transformed ancestor places the board's `position: fixed` parts against itself and may scale
 * them: a 100px box fixed at its corner says where that is, and by how much.
 */
export function frameOf(anchor: Element | null): Frame {
  const r = anchor?.getBoundingClientRect();
  return {
    x: r?.left ?? 0,
    y: r?.top ?? 0,
    kx: (r?.width ?? 0) / ANCHOR || 1,
    ky: (r?.height ?? 0) / ANCHOR || 1,
  };
}

// Counted, so two boards held at once still give text selection back.
const holds = new WeakMap<HTMLElement, { count: number; userSelect: string }>();

/**
 * While something is carried by the pointer: the grabbing hand everywhere, and no text
 * selection. Pointer capture keeps the cursor the root's. Returns how to undo it.
 */
export function hold(root: HTMLElement, pointerId: number | undefined): () => void {
  const page = root.ownerDocument.documentElement;
  const held = holds.get(page) ?? { count: 0, userSelect: page.style.userSelect };
  held.count++;
  holds.set(page, held);
  page.style.userSelect = "none";
  root.ownerDocument.getSelection()?.removeAllRanges();
  if (pointerId !== undefined) {
    try {
      root.setPointerCapture(pointerId);
    } catch {
      // A pointer that is already up, or a synthetic one.
    }
  }
  return () => {
    if (--held.count === 0) {
      page.style.userSelect = held.userSelect;
      holds.delete(page);
    }
    if (pointerId !== undefined && root.hasPointerCapture(pointerId)) {
      root.releasePointerCapture(pointerId);
    }
  };
}
