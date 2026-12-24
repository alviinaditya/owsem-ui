// Generated from components/kanban by scripts/build-tailwind.ts; do not edit.
import { prefersReducedMotion } from "../lib/reduced-motion";
import { type Spring, spring, springAtRest, stepSpring, substeps } from "../lib/spring";
import { cardsOf, columnOf, gapOf, hold, isRtl, originOf } from "./kanban-dom";
import {
  BEND_MAX,
  bendRoom,
  COLS,
  clamp,
  clamp01,
  EDGE,
  easeIn,
  easeInOut,
  FLY,
  GAP_SPRING,
  GHOST,
  HOLD_MS,
  LAG,
  LEAD,
  linear,
  MIN_BUMP,
  OVERSHOOT,
  RESIST,
  ROWS,
  SCROLL_SPEED,
  SETTLE,
  SPRING_LOAD_MS,
  SQUASH,
  SQUASH_MAX,
  SQUASH_PER,
  SWELL,
  sample,
  stripRadius,
  strips,
  TEAR,
  type Tween,
  tween,
} from "./kanban-motion";
import type { KanbanColumn, KanbanItem, KanbanLabels, KanbanMove } from "./kanban-types";

/** A gap in a column: open (the wanted one) or closing. */
export interface Gap {
  key: number;
  col: string;
  index: number;
  p: Spring;
  on: boolean;
}

/** The card being carried. */
export interface CardDrag<T> {
  id: string;
  from: string;
  fromIndex: number;
  item: T;
  w: number;
  h: number;
  /** The space between cards, and the card's corner and fill, read from its styles. */
  space: number;
  radius: number;
  fill: string;
  keyboard: boolean;
  /** Drawn as liquid: not with reduced motion or forced colors. */
  liquid: boolean;
}

interface Live<T> extends CardDrag<T> {
  x0: number;
  y0: number;
  grabX: number;
  grabY: number;
  startX: number;
  startY: number;
  torn: boolean;
  still: boolean;
}

export interface CardHost<T extends KanbanItem> {
  columns: KanbanColumn<T>[];
  folded: string[];
  onMove: (move: KanbanMove) => void;
  nameOf: (item: T) => string;
  labels: KanbanLabels;
  root: HTMLElement | null;
  board: HTMLElement | null;
  row: HTMLElement | null;
  anchor: HTMLElement | null;
  overlay: HTMLElement | null;
  shadow: HTMLElement | null;
  goo: HTMLElement | null;
  announce: (text: string) => void;
  open: (column: string) => void;
  setDrag: (drag: CardDrag<T> | null) => void;
  setGaps: (gaps: Gap[]) => void;
  setArmed: (column: string | null) => void;
  /** The card was put down: its element starts afresh. */
  renew: (id: string, focus: boolean) => void;
}

type Phase = "idle" | "press" | "drag" | "fly" | "carry" | "plop";

// The swell: it grows past the card's edge and runs outward, then settles back inside.
const RIPPLE_AT = [0, 0.3, 0.65, 1];
const RIPPLE_TO = [0.7, 1.13, 1.03, 0.7];

/** One goo shape, placed in its layer. */
function put(
  el: Element | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  scale = "",
): void {
  if (!el) return;
  const { style } = el as HTMLElement;
  style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)${scale}`;
  style.width = `${w.toFixed(2)}px`;
  style.height = `${h.toFixed(2)}px`;
  style.borderRadius = `${r.toFixed(2)}px`;
}

export interface CardDragController<T extends KanbanItem> {
  readonly active: boolean;
  /** Whether a finger's scrolling has to be held: the card is up. */
  readonly holdsTouch: boolean;
  pointerDown(event: PointerEvent, el: HTMLElement, id: string, from: string): void;
  pickUp(el: HTMLElement, id: string, from: string): void;
  carryKey(event: { key: string; preventDefault: () => void }): void;
  /** After React drew: the parts that the loop writes are (back) in the page. */
  sync(): void;
  dispose(): void;
  readonly host: () => CardHost<T>;
}

/**
 * The life of a dragged card: press, pull like taffy until it tears, carry, fly, land. Everything
 * that moves is written straight to the elements by one rAF loop that stops when it has settled;
 * React only renders what comes and goes (the lifted copy, the gaps).
 */
export function createCardDrag<T extends KanbanItem>(
  host: () => CardHost<T>,
): CardDragController<T> {
  let phase: Phase = "idle";
  let d: Live<T> | null = null;
  let px = 0;
  let py = 0;
  let cx = 0; // the lifted card's top left, in viewport px
  let cy = 0;
  let vx = 0;
  let vy = 0;
  let k = 900;
  let c = 55;
  let sx = 1;
  let sy = 1;
  let lift = 0;
  let neck = 1;
  let slot = spring(1);
  let slotTo = 1;
  let originP = 1;
  let clock = 0;
  let last = 0;
  let raf = 0;
  let timer = 0;
  let key = 0;
  let gaps: Gap[] = [];
  let active: Gap | null = null;
  let home = false; // flying back where it came from
  let cancelled = false;
  let swap = false; // the gap it left closes as the ghost's gap appears, in the same frame
  let slotAt: { x: number; y: number } | null = null;
  let over = 0;
  let q = 0; // the bump: how squashed, how fast, along which way
  let qv = 0;
  let ux = 0;
  let uy = 1;
  let swellUntil = 0;
  let bx = 0; // the back of the liquid body, and its velocity
  let by = 0;
  let bvx = 0;
  let bvy = 0;
  let armed: { id: string; at: number } | null = null;
  let ripLive = 1;
  let tweens: { lift?: Tween; neck?: Tween; sx?: Tween; sy?: Tween; a?: Tween; b?: Tween } = {};
  let release: (() => void) | undefined; // cursor and capture
  let press: {
    id: string;
    from: string;
    x: number;
    y: number;
    type: string;
    pointer: number;
    el: HTMLElement;
  } | null = null;

  const columnOfId = (id: string) => host().columns.find((col) => col.id === id);
  /** Cards in a column once the lifted one is taken out. */
  const countIn = (id: string) =>
    (columnOfId(id)?.items ?? []).filter((item) => item.id !== d?.id).length;
  const still = () => d?.still ?? false;

  const listen = () => {
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey, true);
  };
  const unlisten = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onCancel);
    window.removeEventListener("keydown", onKey, true);
    window.clearTimeout(timer);
  };

  /* ---- gaps ---- */
  const publish = () => host().setGaps([...gaps]);
  const retarget = (col: string | null, index = 0, instant = false) => {
    if (active && col === active.col && index === active.index) return;
    if (!active && col === null) return;
    const next: Gap | null =
      col === null ? null : { key: ++key, col, index, p: spring(instant ? 1 : 0), on: true };
    if (active) active.on = false;
    if (next) gaps.push(next);
    active = next;
    publish();
  };
  const elementOf = (gap: Gap) => {
    const { row } = host();
    return row ? gapOf(row, gap.key) : null;
  };
  /** Steps every gap toward open (the wanted one) or shut, and drops the shut ones. */
  const stepGaps = (dt: number) => {
    // A new gap is in the page from the next render; until then nothing moves, or the others
    // would start closing a frame before it starts opening.
    if (!gaps.length || gaps.some((gap) => !elementOf(gap))) return;
    if (still()) {
      for (const gap of gaps) {
        gap.p.p = gap.on ? 1 : 0;
        gap.p.v = 0;
      }
    } else {
      substeps(dt, (h) => {
        for (const gap of gaps) stepSpring(gap.p, gap.on ? 1 : 0, GAP_SPRING.k, GAP_SPRING.c, h);
      });
    }
    const shut = new Set(
      gaps.filter((gap) => !gap.on && gap.p.p < 0.002 && Math.abs(gap.p.v) < 0.05),
    );
    // What is left adds up to exactly one gap.
    const sum = gaps.reduce((total, gap) => total + (shut.has(gap) ? 0 : gap.p.p), 0);
    const scale = active && sum > 1e-6 ? 1 / sum : 1;
    for (const gap of gaps) gap.p.p = shut.has(gap) ? 0 : gap.p.p * scale;
    if (!shut.size) return;
    writeGaps();
    gaps = gaps.filter((gap) => !shut.has(gap));
    publish();
  };
  const writeGaps = () => {
    const { row } = host();
    if (!d || !row) return;
    const full = d.h + d.space;
    const origin = originOf(row);
    if (origin) origin.style.height = `${(Math.max(0, originP) * full).toFixed(2)}px`;
    for (const gap of gaps) {
      const el = elementOf(gap);
      if (!el) continue;
      el.style.height = `${(Math.max(0, gap.p.p) * full).toFixed(2)}px`;
      const ghost = el.firstElementChild as HTMLElement | null;
      if (ghost) ghost.style.opacity = (clamp01(gap.p.p * 1.4 - 0.2) * GHOST).toFixed(3);
    }
  };

  /* ---- drawing ---- */
  const rectOf = (el: Element | null | undefined) => el?.getBoundingClientRect() ?? null;
  const goalRect = () => {
    const { row } = host();
    if (!row) return null;
    const origin = originOf(row);
    if (home || !active) return rectOf(origin);
    return rectOf(elementOf(active));
  };

  const layout = () => {
    if (!d) return;
    const { anchor, overlay, shadow, goo, row } = host();
    const base = anchor?.getBoundingClientRect();
    const offX = base?.left ?? 0;
    const offY = base?.top ?? 0;
    const W = d.w;
    const H = d.h;
    const x = cx;
    const y = cy;
    if (overlay) {
      overlay.style.transform = `translate(${(x - offX).toFixed(2)}px, ${(y - offY).toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
      overlay.style.setProperty("--_lift", lift.toFixed(3));
    }
    writeGaps();
    if (!shadow || !goo || !row) return;
    const cX = x + W / 2;
    const cY = y + H / 2;
    // What is left in the slot: card-sized, centered in the closing gap, pulled a little
    // toward the card while they are still joined.
    const o = rectOf(originOf(row));
    const sCX = slotAt?.x ?? (o ? o.left + o.width / 2 : cX);
    const sCY = slotAt?.y ?? (o ? o.top + Math.max(0, o.height - d.space) / 2 : cY);
    const pull = d.torn ? 0 : clamp01(Math.hypot(px - d.startX, py - d.startY) / TEAR);
    const sxC = sCX + (cX - sCX) * 0.12 * pull;
    const syC = sCY + (cY - sCY) * 0.12 * pull;
    // It shrinks by the same few pixels whatever the card's size: shrunk in proportion, a tall
    // card's leftover would hide behind it, and it would not look stuck to its place.
    const give = (size: number) => 1 - (0.38 * pull * Math.min(size, 90)) / size;
    const ssx = slot.p * give(W);
    const ssy = slot.p * give(H);
    // The neck: drops along the line between them, thinning toward the middle as it stretches.
    const dMax = Math.min(H, 64) * 0.62 * (1 - 0.55 * pull) * neck;
    const drops = [0.25, 0.5, 0.75].map((f) => ({
      x: sxC + (cX - sxC) * f,
      y: syC + (cY - syC) * f,
      d: dMax * (1 - 0.3 * Math.sin(Math.PI * f)),
    }));
    // The body: how far its far ends lag (soft-limited), bowing its edges along a curve that
    // leads where it is held and lags most at the ends furthest from there.
    const [roomX, roomY] = bendRoom(W, H);
    const BX = d.torn ? roomX * Math.tanh((bx - x) / roomX) : 0;
    const BY = d.torn ? roomY * Math.tanh((by - y) / roomY) : 0;
    const gx = d.keyboard ? W / 2 : clamp(d.grabX, W * 0.2, W * 0.8);
    const gy = d.keyboard ? H / 2 : clamp(d.grabY, H * 0.2, H * 0.8);
    const bow = (t: number) => t * t * (1 + LEAD) - LEAD; // -LEAD where held, 1 at the far end
    const R = d.radius;
    const round = Math.min(sx, sy);
    const rows = strips(ROWS, H, W, R).map(({ at, size, inset }) => {
      const t = (at + size / 2 - gy) / Math.max(gy, H - gy);
      return {
        x: x + W / 2 + (inset - W / 2) * sx + BX * bow(t),
        y: y + H / 2 + (at - H / 2) * sy,
        w: (W - 2 * inset) * sx,
        h: size * sy,
        r: stripRadius(size, R) * round,
      };
    });
    const cols = strips(COLS, W, H, R).map(({ at, size, inset }) => {
      const t = (at + size / 2 - gx) / Math.max(gx, W - gx);
      return {
        x: x + W / 2 + (at - W / 2) * sx,
        y: y + H / 2 + (inset - H / 2) * sy + BY * bow(t),
        w: size * sx,
        h: (H - 2 * inset) * sy,
        r: stripRadius(size, R) * round,
      };
    });
    // The layer: just big enough for all of it, with room for the blur.
    let x0 = x - 14;
    let y0 = y - 14;
    let x1 = x + W + 14;
    let y1 = y + H + 14;
    const grow = (a: number, b: number, right: number, bottom: number) => {
      x0 = Math.min(x0, a);
      y0 = Math.min(y0, b);
      x1 = Math.max(x1, right);
      y1 = Math.max(y1, bottom);
    };
    if (ssx > 0.01) {
      grow(sxC - (W * ssx) / 2, syC - (H * ssy) / 2, sxC + (W * ssx) / 2, syC + (H * ssy) / 2);
    }
    if (neck > 0.01) {
      for (const n of drops) grow(n.x - n.d / 2, n.y - n.d / 2, n.x + n.d / 2, n.y + n.d / 2);
    }
    const ex = Math.abs(BX) * (1 + LEAD) + 14;
    const ey = Math.abs(BY) * (1 + LEAD) + 14;
    if (Math.abs(BX) > 0.2 || Math.abs(BY) > 0.2) grow(x - ex, y - ey, x + W + ex, y + H + ey);
    x0 -= 30;
    y0 -= 30;
    x1 += 30;
    y1 += 30;
    for (const layer of [shadow, goo]) {
      layer.style.transform = `translate(${(x0 - offX).toFixed(2)}px, ${(y0 - offY).toFixed(2)}px)`;
      layer.style.width = `${(x1 - x0).toFixed(2)}px`;
      layer.style.height = `${(y1 - y0).toFixed(2)}px`;
      layer.style.setProperty("--_lift", lift.toFixed(3));
    }
    const body = (layer: Element, from: number) => {
      [...rows, ...cols].forEach((b, i) => {
        put(layer.children[from + i], b.x - x0, b.y - y0, b.w, b.h, b.r);
      });
      put(
        layer.children[from + ROWS + COLS],
        x - x0,
        y - y0,
        W,
        H,
        R,
        ` scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
      );
    };
    body(shadow, 0);
    // The goo layer: the slot, the neck, the two swells, then the body.
    const kids = goo.children;
    put(
      kids[0],
      sxC - W / 2 - x0,
      syC - H / 2 - y0,
      W,
      H,
      R,
      ` scale(${Math.max(0, ssx).toFixed(4)}, ${Math.max(0, ssy).toFixed(4)})`,
    );
    drops.forEach((n, i) => {
      put(kids[1 + i], n.x - n.d / 2 - x0, n.y - n.d / 2 - y0, n.d, n.d, n.d / 2);
    });
    // Each swell is a round-ended bar as tall as the card, growing out of its top and bottom by
    // as much as it widens, so a tall card bulges no more than a short one.
    const small = Math.min(H, SWELL);
    const lo = x + small * 0.56;
    const hi = x + W - small * 0.56;
    [
      { run: tweens.a, dx: -90 },
      { run: tweens.b, dx: 90 },
    ].forEach(({ run, dx }, i) => {
      const p = run ? sample(run, clock) : 1;
      let j = 0;
      while (j < 2 && p > (RIPPLE_AT[j + 1] as number)) j++;
      const from = RIPPLE_AT[j] as number;
      const t = clamp01((p - from) / ((RIPPLE_AT[j + 1] as number) - from));
      const a = RIPPLE_TO[j] as number;
      const s = ripLive * (a + ((RIPPLE_TO[j + 1] as number) - a) * t);
      const centre = Math.min(hi, Math.max(lo, cX + dx * (1 - (1 - p) * (1 - p))));
      const w = small * s;
      const h = H + (s - 1) * small;
      put(
        kids[4 + i],
        centre - w / 2 - x0,
        y - y0 - ((s - 1) * small) / 2,
        w,
        h,
        Math.min(w, h) / 2,
      );
    });
    body(goo, 6);
  };

  /* ---- the frame loop: follow, fly, land ---- */
  const hitTest = () => {
    if (!d) return;
    const { row, board, folded, columns } = host();
    const midY = cy + d.h / 2;
    let col: string | null = null;
    let strip: string | null = null; // a collapsed column under the pointer
    // The pointer has to be over the board's visible part, and over a column (a little above its
    // top counts as its top, a little below a short one as its end).
    const view = rectOf(board);
    if (row && view && px >= view.left && px <= view.right) {
      const closed = new Set(folded);
      for (const column of columns) {
        const r = rectOf(columnOf(row, column.id));
        if (!r || px < r.left - d.space || px > r.right + d.space) continue;
        if (py < r.top - 48 || py > r.bottom + 120) continue;
        if (closed.has(column.id)) strip = column.id;
        else col = column.id;
        break;
      }
    }
    // Held over a collapsed column for a moment, it opens.
    if (strip && armed?.id !== strip) {
      armed = { id: strip, at: clock };
      host().setArmed(strip);
    } else if (strip && armed && clock - armed.at > SPRING_LOAD_MS / 1000) {
      armed = null;
      host().setArmed(null);
      host().open(strip);
    } else if (!strip && armed) {
      armed = null;
      host().setArmed(null);
    }
    // Anywhere else, its gap goes back where it came from, so there is always exactly one.
    if (col === null || !row) {
      retarget(d.from, d.fromIndex);
      return;
    }
    // Count the cards, where they are now (the open gap included), whose middle is above its
    // middle: passing a neighbour takes passing its middle as shown, so the gap never flickers.
    const el = columnOf(row, col);
    let index = 0;
    for (const card of el ? cardsOf(el) : []) {
      const r = card.getBoundingClientRect();
      if (r.top + r.height / 2 < midY) index++;
    }
    retarget(col, index);
  };

  const autoScroll = (dt: number) => {
    const { board } = host();
    const r = rectOf(board);
    if (!board || !r) return;
    let v = 0;
    if (px < r.left + EDGE) v = -clamp01((r.left + EDGE - px) / EDGE);
    else if (px > r.right - EDGE) v = clamp01((px - (r.right - EDGE)) / EDGE);
    if (v) board.scrollLeft += v * SCROLL_SPEED * dt;
  };

  const stepTweens = () => {
    const done = (t: Tween) => clock >= t.start + t.duration;
    if (tweens.lift) {
      lift = sample(tweens.lift, clock);
      if (done(tweens.lift)) delete tweens.lift;
    }
    if (tweens.neck) {
      neck = sample(tweens.neck, clock);
      if (done(tweens.neck)) delete tweens.neck;
    }
    if (tweens.sx) {
      sx = sample(tweens.sx, clock);
      if (done(tweens.sx)) delete tweens.sx;
    }
    if (tweens.sy) {
      sy = sample(tweens.sy, clock);
      if (done(tweens.sy)) delete tweens.sy;
    }
  };

  const tick = (now: number) => {
    if (!d) {
      raf = 0;
      return;
    }
    const dt = clamp(last ? (now - last) / 1000 : 1 / 60, 0, 0.05);
    last = now;
    clock += dt;
    stepTweens();
    let goal: { x: number; y: number } | null = null;
    if (phase === "drag") {
      const dx = px - d.startX;
      const dy = py - d.startY;
      if (!d.torn && Math.hypot(dx, dy) > TEAR) tear();
      goal = d.torn
        ? { x: px - d.grabX, y: py - d.grabY }
        : { x: d.x0 + dx * RESIST, y: d.y0 + dy * RESIST };
      if (d.torn && !swap) {
        autoScroll(dt);
        hitTest();
      }
    } else if (phase === "fly" || phase === "carry") {
      const r = goalRect();
      if (r) goal = { x: r.left, y: r.top };
    }
    // The body's back is dragged through the air behind the card, until it lands.
    const trail = (h: number) => {
      if (!d) return;
      if (!d.torn) {
        bx = cx;
        by = cy;
        bvx = vx;
        bvy = vy;
        return;
      }
      const s = phase === "plop" ? SETTLE : LAG;
      bvx += (-s.k * (bx - cx) - s.c * bvx) * h;
      bvy += (-s.k * (by - cy) - s.c * bvy) * h;
      bx += bvx * h;
      by += bvy * h;
      // A hard stop a little past the soft limit, so a fling cannot wind it up: the part of its
      // speed that would take it further out is dropped.
      const [mx, my] = bendRoom(d.w, d.h);
      const lx = bx - cx;
      const ly = by - cy;
      if (Math.abs(lx) > mx * BEND_MAX) {
        bx = cx + Math.sign(lx) * mx * BEND_MAX;
        if ((bvx - vx) * lx > 0) bvx = vx;
      }
      if (Math.abs(ly) > my * BEND_MAX) {
        by = cy + Math.sign(ly) * my * BEND_MAX;
        if ((bvy - vy) * ly > 0) bvy = vy;
      }
    };
    if (slot.p !== slotTo || slot.v !== 0) {
      const [sk, sc] = slotTo ? [400, 30] : [300, 26];
      substeps(dt, (h) => stepSpring(slot, slotTo, sk, sc, h));
      if (springAtRest(slot, slotTo, 0.002)) slot = spring(slotTo);
    }
    if (goal && d.still) {
      cx = goal.x;
      cy = goal.y;
      bx = cx;
      by = cy;
      if (phase === "fly") {
        finish();
        return;
      }
    } else if (goal) {
      // A spring toward the goal (flying to land, toward a point a little past it).
      const landing = phase === "fly" && d.torn;
      const away = Math.hypot(goal.x - cx, goal.y - cy);
      const aim =
        landing && away > 0.5
          ? {
              x: goal.x + ((goal.x - cx) / away) * over,
              y: goal.y + ((goal.y - cy) / away) * over,
            }
          : goal;
      let hit = false;
      const to = goal;
      substeps(dt, (h) => {
        if (hit) return;
        const wx = to.x - cx;
        const wy = to.y - cy;
        vx += (-k * (cx - aim.x) - c * vx) * h;
        vy += (-k * (cy - aim.y) - c * vy) * h;
        cx += vx * h;
        cy += vy * h;
        trail(h);
        // There: it reached its place, passed it this step, or is beside it and no longer closing
        // in (arriving sideways it would otherwise circle the place for ever).
        if (landing) {
          const lx = to.x - cx;
          const ly = to.y - cy;
          const near = Math.hypot(lx, ly);
          if (wx * lx + wy * ly <= 0 || near < 0.75 || (near < 4 && vx * lx + vy * ly <= 0)) {
            hit = true;
          }
        }
      });
      if (landing) {
        // Coming down as it nears its place.
        const low = clamp01(Math.hypot(goal.x - cx, goal.y - cy) / 70);
        delete tweens.lift;
        lift = Math.min(lift, lift + (low - lift) * (1 - Math.exp(-dt * 18)));
      }
      const arrived =
        phase === "fly" &&
        !d.torn &&
        Math.abs(cx - goal.x) < 0.6 &&
        Math.abs(cy - goal.y) < 0.6 &&
        Math.hypot(vx, vy) < 40;
      if (hit) plop(goal, { x: vx, y: vy });
      else if (arrived) plop(goal);
    } else {
      substeps(dt, trail);
      if (phase === "plop") {
        // The bump: squashed along the way it came, wider across, springing back.
        substeps(dt, (h) => {
          qv += (-SQUASH.k * q - SQUASH.c * qv) * h;
          q += qv * h;
        });
        const squash = clamp(q, -0.035, 0.12);
        sx = Math.min(1.035, 1 - squash * ux * ux + 0.45 * squash * uy * uy);
        sy = Math.min(1.035, 1 - squash * uy * uy + 0.45 * squash * ux * ux);
        if (Math.abs(q) < 0.0015 && Math.abs(qv) < 0.04 && clock >= swellUntil) {
          finish();
          return;
        }
      }
    }
    if (!d) return;
    stepGaps(dt);
    layout();
    raf = requestAnimationFrame(tick);
  };
  const run = () => {
    if (raf) return;
    last = 0;
    raf = requestAnimationFrame(tick);
  };

  /* ---- the life of a drag ---- */
  const begin = (
    id: string,
    from: string,
    el: HTMLElement,
    startX: number,
    startY: number,
    keyboard: boolean,
    pointer?: number,
  ) => {
    const column = columnOfId(from);
    const fromIndex = column ? column.items.findIndex((item) => item.id === id) : -1;
    const item = column?.items[fromIndex];
    if (!column || !item) {
      phase = "idle";
      return;
    }
    const r = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const reduce = prefersReducedMotion();
    const liquid = !reduce && !window.matchMedia("(forced-colors: active)").matches;
    const torn = keyboard || reduce;
    const card: CardDrag<T> = {
      id,
      from,
      fromIndex,
      item,
      w: r.width,
      h: r.height,
      space: Number.parseFloat(style.marginBottom) || 0,
      radius: Number.parseFloat(style.borderTopLeftRadius) || 0,
      fill: style.backgroundColor,
      keyboard,
      liquid,
    };
    d = {
      ...card,
      x0: r.left,
      y0: r.top,
      grabX: startX - r.left,
      grabY: startY - r.top,
      startX,
      startY,
      torn,
      still: reduce,
    };
    // The pointer has moved on since the press; only the keyboard has no pointer.
    if (keyboard) {
      px = startX;
      py = startY;
    }
    vx = vy = bvx = bvy = 0;
    k = torn ? 520 : 900;
    c = torn ? 32 : 55;
    home = false;
    cancelled = false;
    active = null;
    slotAt = null;
    gaps = [];
    swap = false;
    armed = null;
    tweens = {};
    cx = bx = r.left;
    cy = by = r.top;
    sx = sy = 1;
    lift = 0;
    originP = 1;
    slotTo = torn ? 0 : 1;
    slot = spring(slotTo);
    neck = torn ? 0 : 1;
    ripLive = 1;
    clock = 0;
    phase = keyboard ? "carry" : "drag";
    if (!keyboard) {
      const { root } = host();
      if (root) release = hold(root, pointer);
    }
    host().setDrag(card);
    host().setGaps([]);
    if (torn) {
      // No taffy: the card lifts out and a gap holds its place.
      originP = 0;
      retarget(from, fromIndex, true);
      if (reduce) lift = 1;
      else tweens.lift = tween([0, 1], clock, 0.2);
    }
    run();
    if (keyboard) {
      const { labels, nameOf, announce } = host();
      announce(labels.picked(nameOf(item), column.title, fromIndex + 1, countIn(from) + 1));
    }
  };

  const tear = () => {
    const { row } = host();
    if (!d || !row) return;
    d.torn = true;
    k = 520; // it catches up with the pointer, overshooting a little
    c = 30;
    // The gap it left becomes the landing gap in one step, so the column never holds both at
    // once and grows; the leftover liquid drains away where it was.
    const o = rectOf(originOf(row));
    if (o) slotAt = { x: o.left + o.width / 2, y: o.top + Math.max(0, o.height - d.space) / 2 };
    swap = true;
    retarget(d.from, d.fromIndex, true);
    tweens.neck = tween([1, 0], clock, 0.16, easeIn);
    slotTo = 0;
    tweens.lift = tween([lift, 1], clock, 0.2);
    tweens.sx = tween([1, 1.05, 0.98, 1], clock, 0.42, easeInOut, [0, 0.3, 0.65, 1]);
    tweens.sy = tween([1, 0.96, 1.01, 1], clock, 0.42, easeInOut, [0, 0.3, 0.65, 1]);
  };

  const drop = (cancel = false) => {
    if (!d || (phase !== "drag" && phase !== "carry")) return;
    if (!d.torn) {
      // Never tore: it snaps back like a rubber band.
      home = true;
      k = 620;
      c = 32;
      slotTo = 1;
      tweens.lift = tween([lift, 0], clock, 0.2);
      phase = "fly";
      return;
    }
    // Cancelled: it goes home, onto a ghost where it came from.
    if (cancel || !active) retarget(d.from, d.fromIndex);
    k = FLY.k;
    c = FLY.c;
    const r = goalRect();
    const far = r ? Math.hypot(r.left - cx, r.top - cy) : 0;
    over = clamp(far / 3, OVERSHOOT[0], OVERSHOOT[1]);
    phase = "fly";
    // Reduced motion: there at once (the loop draws one last frame once the gap is in).
  };

  /** It lands at `at`, arriving at velocity `v`; a card snapping back has none. */
  const plop = (at: { x: number; y: number }, v?: { x: number; y: number }) => {
    phase = "plop";
    cx = at.x;
    cy = at.y;
    vx = vy = 0;
    tweens.lift = tween([lift, 0], clock, 0.12);
    const fast = v ? Math.hypot(v.x, v.y) : 0;
    const speed = v ? Math.max(fast, MIN_BUMP) : 0;
    ux = v && fast > 1 ? v.x / fast : 0;
    uy = v && fast > 1 ? v.y / fast : 1;
    delete tweens.sx;
    delete tweens.sy;
    q = 0;
    qv = Math.min(SQUASH_MAX, speed * SQUASH_PER) * Math.sqrt(SQUASH.k) * 1.5;
    swellUntil = clock;
    if (speed > 250) {
      // The swell, as big as the bump.
      ripLive = Math.min(1, 0.9 + speed / 18000);
      tweens.a = tween([0, 1], clock, 0.44, linear);
      tweens.b = tween([0, 1], clock + 0.03, 0.4, linear);
      swellUntil = clock + 0.47;
    }
  };

  const reset = () => {
    d = null;
    phase = "idle";
    active = null;
    gaps = [];
    home = false;
    armed = null;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    unlisten();
    release?.();
    release = undefined;
  };

  const finish = () => {
    if (!d) return;
    const card = d;
    const target = home ? null : active;
    const moved = !!target && !(target.col === card.from && target.index === card.fromIndex);
    const { labels, nameOf, announce } = host();
    if (card.keyboard) {
      if (target && !cancelled) {
        const title = columnOfId(target.col)?.title ?? target.col;
        announce(
          labels.dropped(nameOf(card.item), title, target.index + 1, countIn(target.col) + 1),
        );
      } else announce(labels.cancelled(nameOf(card.item)));
    }
    reset();
    const h = host();
    h.setDrag(null);
    h.setGaps([]);
    h.setArmed(null);
    h.renew(card.id, card.keyboard);
    if (moved && target) {
      h.onMove({ id: card.id, from: card.from, to: target.col, index: target.index });
    }
  };

  /* ---- input ---- */
  const startFromPress = () => {
    const p = press;
    press = null;
    window.clearTimeout(timer);
    if (p) begin(p.id, p.from, p.el, p.x, p.y, false, p.pointer);
  };
  const forget = () => {
    press = null;
    phase = "idle";
    unlisten();
  };
  const onMove = (e: PointerEvent) => {
    px = e.clientX;
    py = e.clientY;
    if (phase !== "press" || !press) return;
    const far = Math.hypot(e.clientX - press.x, e.clientY - press.y);
    if (press.type === "mouse") {
      if (far > 4) startFromPress();
    } else if (far > 10) forget(); // moved before the hold: it was a scroll
  };
  const onUp = (e: PointerEvent) => {
    if (phase === "press") forget();
    else {
      // It drops where it was let go, even if no frame has looked there yet.
      px = e.clientX;
      py = e.clientY;
      if (phase === "drag" && d?.torn && !swap) hitTest();
      unlisten();
      release?.();
      release = undefined;
      drop();
    }
  };
  const onCancel = () => {
    if (phase === "press") forget();
    else {
      unlisten();
      release?.();
      release = undefined;
      drop(true);
    }
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || phase !== "drag") return;
    e.preventDefault();
    e.stopPropagation();
    cancelled = true;
    onCancel();
  };

  return {
    host,
    get active() {
      return phase !== "idle";
    },
    get holdsTouch() {
      return phase === "drag";
    },
    pointerDown(event, el, id, from) {
      if (phase !== "idle") return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const inner = (event.target as Element).closest(
        "button, a, input, textarea, select, [data-no-drag]",
      );
      if (inner && el.contains(inner)) return;
      press = {
        id,
        from,
        x: event.clientX,
        y: event.clientY,
        type: event.pointerType,
        pointer: event.pointerId,
        el,
      };
      px = event.clientX;
      py = event.clientY;
      phase = "press";
      listen();
      if (event.pointerType !== "mouse") {
        timer = window.setTimeout(() => phase === "press" && startFromPress(), HOLD_MS);
      }
    },
    pickUp(el, id, from) {
      if (phase === "idle") begin(id, from, el, 0, 0, true);
    },
    carryKey(e) {
      if (!d || phase !== "carry") return;
      const { columns, folded, labels, nameOf, announce } = host();
      const here = active ?? { col: d.from, index: d.fromIndex };
      let col = here.col;
      let index = here.index;
      if (e.key === "ArrowUp") index = Math.max(0, index - 1);
      else if (e.key === "ArrowDown") index = Math.min(countIn(col), index + 1);
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const { row } = host();
        // Columns mirror right to left, and the arrows follow what is seen.
        const step = (e.key === "ArrowLeft" ? -1 : 1) * (row && isRtl(row) ? -1 : 1);
        const next = columns[columns.findIndex((column) => column.id === col) + step];
        if (!next) {
          e.preventDefault();
          return;
        }
        col = next.id;
        index = Math.min(countIn(col), index);
        if (folded.includes(col)) host().open(col); // a collapsed column opens for it
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        drop();
        return;
      } else if (e.key === "Escape") {
        e.preventDefault();
        retarget(d.from, d.fromIndex);
        cancelled = true;
        drop();
        return;
      } else if (e.key === "Tab") {
        e.preventDefault();
        return;
      } else return;
      e.preventDefault();
      if (col === here.col && index === here.index) return;
      retarget(col, index);
      const title = columnOfId(col)?.title ?? col;
      announce(labels.moved(nameOf(d.item), title, index + 1, countIn(col) + 1));
    },
    sync() {
      if (!d) return;
      const card = d;
      if (!columnOfId(card.from)?.items.some((item) => item.id === card.id)) {
        // The card left the board while it was carried: nothing to move.
        reset();
        const h = host();
        h.setDrag(null);
        h.setGaps([]);
        h.setArmed(null);
        return;
      }
      if (swap && active && elementOf(active)) {
        swap = false;
        originP = 0;
      }
      layout();
    },
    dispose() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      press = null;
      d = null;
      phase = "idle";
      unlisten();
      release?.();
      release = undefined;
    },
  };
}
