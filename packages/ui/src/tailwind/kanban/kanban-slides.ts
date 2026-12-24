// Generated from components/kanban by scripts/build-tailwind.ts; do not edit.
import { cardsOf, columnsOf, type Frame } from "./kanban-dom";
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
  { kx, ky }: Frame,
): void {
  // Moves are read on screen, and written in the board's own px.
  const move = (el: HTMLElement, x: number, y: number) => {
    const dx = x / kx;
    const dy = y / ky;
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

/** The least a card moves as it drops in, in px. */
const DROP = 10;

/**
 * Cards new to the board drop into place. With `slides`, what they pushed down slides there, unless
 * the caller has already measured a slide for this change. `still` only fades them in.
 */
export function enter(
  row: Element,
  added: Set<string>,
  { still, slides }: { still: boolean; slides: boolean },
): void {
  for (const column of columnsOf(row)) {
    let push = 0; // how far the new cards above have moved what follows
    let old = 0;
    const cards = cardsOf(column);
    for (const card of cards) {
      const by = push ? [{ transform: `translateY(${-push}px)` }, { transform: "none" }] : null;
      if (added.has(card.dataset.id ?? "")) {
        if (still) card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
        else {
          card.animate(
            [
              { opacity: 0, transform: `translateY(${-DROP - push}px)` },
              { opacity: 1, transform: "none" },
            ],
            { duration: 240, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
          );
        }
        push += card.offsetHeight + (Number.parseFloat(getComputedStyle(card).marginBottom) || 0);
      } else {
        old++;
        if (by && slides && !still) springAnimate(card, by, SLIDE);
      }
    }
    // The footer button goes down with them; an empty column's slot had its room already.
    const footer = column.querySelector(':scope > * > [data-slot="kanban-add-footer"]');
    if (footer && push && old && slides && !still) {
      springAnimate(
        footer,
        [{ transform: `translateY(${-push}px)` }, { transform: "none" }],
        SLIDE,
      );
    }
  }
}

const morphs = new WeakMap<Element, Animation>();

/** A column that collapsed or opened grows or shrinks to its new size from its old one. */
export function morph(column: HTMLElement, from: DOMRect, { kx, ky }: Frame): void {
  // A fold on top of one still under way: that one gives up its place.
  morphs.get(column)?.cancel();
  const to = column.getBoundingClientRect();
  const content = column.querySelector<HTMLElement>(':scope > [data-slot="kanban-content"]');
  // The content keeps its width while the column grows around it.
  if (content) content.style.width = `${content.offsetWidth}px`;
  column.dataset.morphing = "";
  const run = springAnimate(
    column,
    [
      { width: `${from.width / kx}px`, height: `${from.height / ky}px` },
      { width: `${to.width / kx}px`, height: `${to.height / ky}px` },
    ],
    MORPH,
  );
  morphs.set(column, run);
  const done = () => {
    // A later morph owns the column now.
    if (morphs.get(column) !== run) return;
    delete column.dataset.morphing;
    if (content) content.style.width = "";
  };
  run.onfinish = done;
  run.oncancel = done;
}
