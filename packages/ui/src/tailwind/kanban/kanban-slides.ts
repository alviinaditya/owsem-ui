// Generated from components/kanban by scripts/build-tailwind.ts; do not edit.
import { cardsOf, columnsOf } from "./kanban-dom";
import { MORPH, SLIDE, springAnimate } from "./kanban-motion";

/** Where every column and card is, as shown. Cards are relative to their column. */
export interface Snapshot {
  columns: Map<string, number>;
  cards: Map<string, { column: string; x: number; y: number }>;
}

export function snapshot(row: Element): Snapshot {
  const columns = new Map<string, number>();
  const cards: Snapshot["cards"] = new Map();
  for (const column of columnsOf(row)) {
    const id = column.dataset.id ?? "";
    const box = column.getBoundingClientRect();
    columns.set(id, box.left);
    for (const card of cardsOf(column)) {
      const r = card.getBoundingClientRect();
      cards.set(card.dataset.id ?? "", { column: id, x: r.left - box.left, y: r.top - box.top });
    }
  }
  return { columns, cards };
}

/**
 * Slides what changed place since `first` from where it was shown. `lifted` is a column the
 * pointer holds. A slide already under way is left alone where its place did not change.
 */
export function slide(
  row: Element,
  first: Snapshot,
  running: Map<Element, Animation>,
  lifted: string | null,
): void {
  const move = (el: HTMLElement, dx: number, dy: number) => {
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
    const run = springAnimate(
      el,
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
      SLIDE,
    );
    running.set(el, run);
    run.onfinish = () => running.get(el) === run && running.delete(el);
  };
  for (const column of columnsOf(row)) {
    const id = column.dataset.id ?? "";
    const was = first.columns.get(id);
    if (id === lifted || was === undefined) continue;
    if (Math.abs(was - column.getBoundingClientRect().left) >= 0.5) {
      running.get(column)?.cancel();
      move(column, was - column.getBoundingClientRect().left, 0);
    }
    const box = column.getBoundingClientRect();
    for (const card of cardsOf(column)) {
      const from = first.cards.get(card.dataset.id ?? "");
      if (from?.column !== id) continue;
      let r = card.getBoundingClientRect();
      if (
        Math.abs(from.x - (r.left - box.left)) < 0.5 &&
        Math.abs(from.y - (r.top - box.top)) < 0.5
      ) {
        continue;
      }
      running.get(card)?.cancel();
      r = card.getBoundingClientRect(); // where it is laid out, without its old slide
      move(card, from.x - (r.left - box.left), from.y - (r.top - box.top));
    }
  }
}

/** A column that collapsed or opened grows or shrinks to its new size from its old one. */
export function morph(column: HTMLElement, from: DOMRect): void {
  const to = column.getBoundingClientRect();
  const content = column.querySelector<HTMLElement>(':scope > [data-slot="kanban-content"]');
  // The content keeps its width while the column grows around it.
  if (content) content.style.width = `${content.offsetWidth}px`;
  column.dataset.morphing = "";
  const run = springAnimate(
    column,
    [
      { width: `${from.width}px`, height: `${from.height}px` },
      { width: `${to.width}px`, height: `${to.height}px` },
    ],
    MORPH,
  );
  const done = () => {
    delete column.dataset.morphing;
    if (content) content.style.width = "";
  };
  run.onfinish = done;
  run.oncancel = done;
}
