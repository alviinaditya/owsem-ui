// Generated from components/kanban by scripts/build-tailwind.ts; do not edit.
import { type Spring, spring, stepSpring, substeps } from "../lib/spring";
import { columnOf, frameOf, hold, isRtl } from "./kanban-dom";
import {
  COL_FOLLOW,
  COL_LAND,
  COL_SKEW,
  clamp,
  clamp01,
  EDGE,
  HOLD_MS,
  SCROLL_SPEED,
  SLIDE,
} from "./kanban-motion";
import type { KanbanColumnMove, KanbanLabels } from "./kanban-types";

export interface ColumnHost {
  ids: string[];
  titleOf: (id: string) => string;
  onColumnMove: ((move: KanbanColumnMove) => void) | undefined;
  labels: KanbanLabels;
  root: HTMLElement | null;
  anchor: HTMLElement | null;
  board: HTMLElement | null;
  row: HTMLElement | null;
  /** The outline of where the lifted column will land. */
  place: HTMLElement | null;
  announce: (text: string) => void;
  /** Remembers where everything is, to slide it from there after the next render. */
  snap: () => void;
  setOrder: (ids: string[] | null) => void;
  setLifted: (id: string | null) => void;
  closeMenu: () => void;
  /** Another drag (a card's) is under way. */
  busy: () => boolean;
}

export interface ColumnDragController {
  readonly holdsTouch: boolean;
  /** A header is pressed, or a column is carried or settling. */
  readonly active: boolean;
  /** A column was just dragged: the click that ends it is not a click. */
  readonly dragged: boolean;
  pointerDown(event: PointerEvent, id: string): void;
  /** After React drew: keep the lifted column and its outline where they are. */
  sync(): void;
  dispose(): void;
}

interface Carried {
  id: string;
  grabX: number;
  x: number;
  y: Spring;
  startY: number;
  vx: number;
  skew: Spring;
  place: Spring;
  settle: boolean;
}

/** A column dragged by its header: it follows, leans with its speed, and settles with a wobble. */
export function createColumnDrag(host: () => ColumnHost): ColumnDragController {
  let press: { id: string; x: number; y: number; type: string; pointer: number } | null = null;
  let cd: Carried | null = null;
  let order: string[] = [];
  let px = 0;
  let py = 0;
  let last = 0;
  let raf = 0;
  let timer = 0;
  let dragged = false;
  let release: (() => void) | undefined;
  let pointer: number | undefined; // the only pointer this drag listens to

  const unlisten = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onCancel);
    window.removeEventListener("keydown", onKey, true);
    window.clearTimeout(timer);
  };

  const start = () => {
    const p = press;
    const { row, root } = host();
    const el = p && row ? columnOf(row, p.id) : null;
    if (!p || !el) return;
    window.clearTimeout(timer);
    const r = el.getBoundingClientRect();
    const ids = host().ids;
    cd = {
      id: p.id,
      grabX: own()(px - r.left),
      x: own()(r.left),
      vx: 0,
      y: spring(0),
      startY: p.y,
      skew: spring(0),
      place: spring(el.offsetLeft),
      settle: false,
    };
    press = null;
    dragged = true;
    order = ids;
    if (root) release = hold(root, p.pointer);
    host().closeMenu();
    host().setOrder(ids);
    host().setLifted(p.id);
    if (raf) cancelAnimationFrame(raf);
    last = 0;
    raf = requestAnimationFrame(tick);
  };

  /** Everything back as it was: the carried column left the board. */
  const abort = () => {
    unlisten();
    release?.();
    release = undefined;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    press = null;
    cd = null;
    dragged = false;
    host().setOrder(null);
    host().setLifted(null);
  };

  /** Columns that came or went while one is carried. */
  const reconcile = () => {
    if (!cd) return;
    const { ids } = host();
    const present = new Set(ids);
    if (!present.has(cd.id)) {
      abort();
      return;
    }
    const next = order.filter((id) => present.has(id));
    const known = new Set(next);
    ids.forEach((id, i) => {
      if (!known.has(id)) next.splice(i, 0, id);
    });
    if (next.join("\u0000") !== order.join("\u0000")) {
      order = next;
      host().setOrder(next);
    }
  };

  /** Screen px to the board's own, under a scaled ancestor. */
  const own = () => {
    const { kx } = frameOf(host().anchor);
    return (screen: number) => screen / kx;
  };

  const draw = () => {
    const { row, place } = host();
    const el = cd && row ? columnOf(row, cd.id) : null;
    if (!cd || !row || !el) return;
    const home = own()(row.getBoundingClientRect().left) + el.offsetLeft; // where it is laid out
    el.style.transform = `translate3d(${(cd.x - home).toFixed(2)}px, ${cd.y.p.toFixed(2)}px, 0) skewX(${cd.skew.p.toFixed(3)}deg)`;
    if (!place) return;
    place.style.transform = `translate(${cd.place.p.toFixed(2)}px, ${el.offsetTop}px)`;
    place.style.width = `${el.offsetWidth}px`;
    place.style.height = `${el.offsetHeight}px`;
    place.style.visibility = "visible";
  };

  const tick = (now: number) => {
    const { row, board } = host();
    const el = cd && row ? columnOf(row, cd.id) : null;
    if (!cd || !row || !el) {
      raf = 0;
      return;
    }
    const card = cd;
    const dt = clamp(last ? (now - last) / 1000 : 1 / 60, 0, 0.05);
    last = now;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const at = own();
    const home = at(row.getBoundingClientRect().left) + el.offsetLeft;
    const gx = card.settle ? home : at(px) - card.grabX;
    // It rides a little up or down with the pointer, held back.
    const gy = card.settle ? 0 : clamp(at(py - card.startY) * 0.12, -14, 14);
    if (still) {
      card.x = gx;
      card.vx = 0;
      card.y = spring(gy);
      card.skew = spring(0);
      card.place = spring(el.offsetLeft);
    } else {
      const x = { p: card.x, v: card.vx };
      substeps(dt, (h) => {
        stepSpring(x, gx, COL_FOLLOW.k, COL_FOLLOW.c, h);
        stepSpring(card.y, gy, COL_FOLLOW.k, COL_FOLLOW.c, h);
        // It leans: its bottom lags behind its header, and wobbles when it stops.
        const lean = card.settle ? 0 : clamp(-x.v * 0.004, -5, 5);
        const sk = card.settle ? COL_LAND : COL_SKEW;
        stepSpring(card.skew, lean, sk.k, sk.c, h);
        stepSpring(card.place, el.offsetLeft, SLIDE.k, SLIDE.c, h);
      });
      card.x = x.p;
      card.vx = x.v;
    }
    draw();
    if (!card.settle) {
      const view = board?.getBoundingClientRect();
      if (board && view) {
        let v = 0;
        const x = at(px);
        const left = at(view.left);
        const right = at(view.right);
        if (x < left + EDGE) v = -clamp01((left + EDGE - x) / EDGE);
        else if (x > right - EDGE) v = clamp01((x - (right - EDGE)) / EDGE);
        if (v) board.scrollLeft += v * SCROLL_SPEED * dt;
      }
      // Past the middle of a neighbour, they swap.
      const others = order.filter((id) => id !== card.id);
      const mid = card.x + el.offsetWidth / 2;
      const rowLeft = at(row.getBoundingClientRect().left);
      const rtl = isRtl(row);
      let index = 0;
      for (const id of others) {
        const other = columnOf(row, id);
        if (!other) continue;
        const theirs = rowLeft + other.offsetLeft + other.offsetWidth / 2;
        if (rtl ? theirs > mid : theirs < mid) index++;
      }
      const next = [...others.slice(0, index), card.id, ...others.slice(index)];
      if (next.join("\u0000") !== order.join("\u0000")) {
        host().snap();
        order = next;
        host().setOrder(next);
      }
    } else if (
      Math.abs(card.x - home) < 0.5 &&
      Math.abs(card.y.p) < 0.5 &&
      Math.hypot(card.vx, card.y.v) < 20 &&
      Math.abs(card.skew.p) < 0.08 &&
      Math.abs(card.skew.v) < 1
    ) {
      finish();
      return;
    }
    raf = requestAnimationFrame(tick);
  };

  const drop = (cancel: boolean) => {
    unlisten();
    release?.();
    release = undefined;
    if (!cd) return;
    if (cancel) {
      const ids = host().ids;
      if (order.join("\u0000") !== ids.join("\u0000")) {
        host().snap();
        order = ids;
        host().setOrder(ids);
      }
    }
    cd.settle = true;
    window.setTimeout(() => {
      dragged = false;
    }, 0);
  };

  const finish = () => {
    const card = cd;
    if (!card) return;
    const { row, titleOf, onColumnMove, labels, announce } = host();
    const el = row ? columnOf(row, card.id) : null;
    if (el) el.style.transform = "";
    raf = 0;
    cd = null;
    // Against the columns as they are now.
    const { ids } = host();
    const from = ids.indexOf(card.id);
    const present = new Set(ids);
    const to = order.filter((id) => present.has(id)).indexOf(card.id);
    // If the move is not taken up, the old order slides back.
    host().snap();
    if (to !== from && from >= 0 && to >= 0) {
      onColumnMove?.({ id: card.id, from, to });
      announce(labels.columnMoved(titleOf(card.id), to + 1, order.length));
    }
    host().setOrder(null);
    host().setLifted(null);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    px = e.clientX;
    py = e.clientY;
    if (!press) return;
    const far = Math.hypot(e.clientX - press.x, e.clientY - press.y);
    if (press.type === "mouse") {
      if (far > 5) start();
    } else if (far > 10) {
      // A finger that moves before the hold scrolls instead.
      press = null;
      unlisten();
    }
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    if (cd) drop(false);
    else {
      press = null;
      unlisten();
    }
  };
  const onCancel = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    if (cd) drop(true);
    else {
      press = null;
      unlisten();
    }
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !cd) return;
    e.preventDefault();
    e.stopPropagation();
    drop(true);
  };

  return {
    get holdsTouch() {
      return cd !== null && !cd.settle;
    },
    get active() {
      return press !== null || cd !== null;
    },
    get dragged() {
      return dragged;
    },
    pointerDown(event, id) {
      if (!host().onColumnMove || press || cd || host().busy()) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const inner = (event.target as Element).closest(
        'button:not([data-slot="kanban-strip"]), a, input, textarea, select, [data-no-drag]',
      );
      if (inner) return;
      press = {
        id,
        x: event.clientX,
        y: event.clientY,
        type: event.pointerType,
        pointer: event.pointerId,
      };
      px = event.clientX;
      py = event.clientY;
      pointer = event.pointerId;
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
      window.addEventListener("keydown", onKey, true);
      if (event.pointerType !== "mouse") timer = window.setTimeout(start, HOLD_MS);
    },
    sync() {
      reconcile();
      draw();
    },
    dispose() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      press = null;
      cd = null;
      unlisten();
      release?.();
      release = undefined;
    },
  };
}
