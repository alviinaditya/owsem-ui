// Generated from components/kanban by scripts/build-tailwind.ts; do not edit.
import type { useRender } from "@base-ui/react/use-render";
import type { ReactNode } from "react";

/** A card. Only `id` is needed; add whatever `renderCard` shows. */
export type KanbanItem = { id: string };

export type KanbanColumn<T extends KanbanItem = KanbanItem> = {
  id: string;
  title: string;
  items: T[];
};

/** A card moved. `index` is its place in `to`, counted once it has left `from`. */
export type KanbanMove = { id: string; from: string; to: string; index: number };

/** A column moved from place `from` to place `to`, both counted in the order before the move. */
export type KanbanColumnMove = { id: string; from: number; to: number };

/**
 * One more entry in a column's menu. Entries that share a `section` form a labelled group. With
 * `checked` set, an entry is a choice: two or more in a section are radio items, one is a
 * checkbox item.
 */
export type KanbanMenuItem = {
  id: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean | undefined;
  checked?: boolean | undefined;
  section?: string | undefined;
  icon?: ReactNode;
};

export type KanbanLabels = {
  /** The board's name when it has no `aria-label`. */
  board: string;
  instructions: string;
  cardRole: string;
  empty: string;
  picked: (card: string, column: string, position: number, count: number) => string;
  moved: (card: string, column: string, position: number, count: number) => string;
  dropped: (card: string, column: string, position: number, count: number) => string;
  cancelled: (card: string) => string;
  /** The carried card left the board's data. */
  removed: (card: string) => string;
  columnMenu: (column: string) => string;
  /** The footer button's words. */
  addCard: string;
  /** The header's "+" button. */
  addCardTo: (column: string) => string;
  collapse: (column: string) => string;
  expand: (column: string, count: number) => string;
  collapseItem: string;
  moveLeft: string;
  moveRight: string;
  columnHandle: string;
  columnMoved: (column: string, position: number, count: number) => string;
  collapsed: (column: string) => string;
  expanded: (column: string) => string;
};

export const KANBAN_LABELS: KanbanLabels = {
  board: "Board",
  instructions:
    "Press Space or Enter to pick up a card. Use the arrow keys to move it, Space or Enter to " +
    "drop it, Escape to put it back.",
  cardRole: "movable card",
  empty: "Drop cards here",
  picked: (card, column, at, of) => `Picked up ${card}. ${column}, position ${at} of ${of}.`,
  moved: (card, column, at, of) => `${card}: ${column}, position ${at} of ${of}.`,
  dropped: (card, column, at, of) => `Dropped ${card} in ${column}, position ${at} of ${of}.`,
  cancelled: (card) => `${card} is back where it was.`,
  removed: (card) => `${card} is no longer on the board.`,
  columnMenu: (column) => `${column} column menu`,
  addCard: "Add card",
  addCardTo: (column) => `Add card to ${column}`,
  collapse: (column) => `Collapse ${column}`,
  expand: (column, n) => `Expand ${column}, ${n} ${n === 1 ? "card" : "cards"}`,
  collapseItem: "Collapse column",
  moveLeft: "Move left",
  moveRight: "Move right",
  columnHandle: "Drag to move the column",
  columnMoved: (column, at, of) => `${column} moved to position ${at} of ${of}.`,
  collapsed: (column) => `${column} collapsed.`,
  expanded: (column) => `${column} expanded.`,
};

export interface KanbanRootProps<T extends KanbanItem>
  extends Omit<useRender.ComponentProps<"div">, "children" | "className" | "defaultValue"> {
  className?: string | undefined;
  columns: KanbanColumn<T>[];
  /**
   * The inside of a card; the board draws the card around it. `dragging` is the lifted copy,
   * `ghost` the faded copy that marks where it would land.
   */
  renderCard: (item: T, state: { dragging: boolean; ghost: boolean }) => ReactNode;
  /** A card was put somewhere else. Update `columns` to match. */
  onMove: (move: KanbanMove) => void;
  /**
   * A column was dragged by its header or moved from its menu. Without it, columns stay put.
   * Reorder `columns` to match.
   */
  onColumnMove?: ((move: KanbanColumnMove) => void) | undefined;
  /**
   * Draws "add" buttons in every open column: a "+" in its header and one under its last card.
   * Both call this with the column; add the card to `columns`, or open your own form. A card that
   * arrives drops in. Focus moves to it only if your next change to the cards adds exactly one to
   * that column while focus has stayed on the button, so a dialog keeps its own focus flow.
   */
  onAddCard?: ((column: KanbanColumn<T>) => void) | undefined;
  /** The collapsed columns' ids, when controlled. */
  collapsed?: string[] | undefined;
  defaultCollapsed?: string[] | undefined;
  onCollapsedChange?: ((ids: string[]) => void) | undefined;
  /** More entries for a column's menu, after collapse, move left, and move right. */
  columnMenu?: ((column: KanbanColumn<T>) => KanbanMenuItem[]) | undefined;
  /** A card's name in announcements. Defaults to its id. */
  getLabel?: ((item: T) => string) | undefined;
  labels?: Partial<KanbanLabels> | undefined;
}
