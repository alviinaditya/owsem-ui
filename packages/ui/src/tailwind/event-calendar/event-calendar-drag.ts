// Generated from components/event-calendar by scripts/build-tailwind.ts; do not edit.
// Dragging an event to another day. One rAF loop writes styles straight to the elements while a
// drag or its settling runs, and stops when it is at rest; React renders only the pick up and the
// end. It is liquid: the event stretches from its place like taffy until it tears off, leans into
// its motion and trails two drops, and the day under it wells up a pool that pulls it in.

import { type Spring, spring, springAtRest, stepSpring, substeps } from "../lib/spring";
import { addDays, toISODate } from "../calendar/dates";
import { fromKey } from "./event-calendar-dates";
import { bounce, DROP, motionScale, plop, reduced } from "./event-calendar-motion";

/** How far an event stretches from its place before it tears off. */
const TEAR = 44;
/** How much of the pull it follows until then. */
const RESIST = 0.5;
/** How close a pool is when it pulls the event in. */
const POOL_REACH = 34;
/** Press and hold before a touch or a pen drags, so a swipe still scrolls. */
const HOLD = 260;
/** Seconds to fly into its new place. */
const FLY = 0.2;
/** Room around the goo layer's shapes, for the blur. */
const PAD = 24;
/** How long a drop waits for the app to move the event before it goes back. */
const WAIT = 120;

const DAY = '[data-slot="event-calendar-day"]';
const LIST = '[data-slot="event-calendar-list"]';
const MORE = '[data-slot="event-calendar-more"]';
const SHOWN = "[data-event-id]:not([data-leaving]):not([data-gone])";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Where the event would go in a day, welling up (`h`) while `on`. */
interface Pool {
  day: string;
  x: number;
  y: number;
  w: number;
  h: Spring;
  on: boolean;
}

interface Drag {
  id: string;
  from: string;
  /** The chip it was picked up from. */
  el: HTMLElement;
  keyboard: boolean;
  touch: boolean;
  phase: "press" | "carry" | "wait" | "fly" | "home";
  /** The pointer, and where the press started, in the viewport. */
  px: number;
  py: number;
  sx: number;
  sy: number;
  /** Where it is held, from the chip's corner. */
  gx: number;
  gy: number;
  w: number;
  h: number;
  /** The gap below a chip. */
  gap: number;
  /** The place it came from, in the calendar. */
  slot: Box;
  x: Spring;
  y: Spring;
  rot: Spring;
  lift: Spring;
  t1x: Spring;
  t1y: Spring;
  t2x: Spring;
  t2y: Spring;
  torn: boolean;
  slotK: Spring;
  over: string | null;
  /** The day it was let go over. */
  to: string | null;
  pools: Pool[];
  fly: {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    w1: number;
    t: number;
    into: "chip" | "more";
    el: HTMLElement;
  } | null;
  days: Map<string, Box>;
  timer: number;
  /** Takes this press's pointer listeners off. */
  detach: () => void;
  /** What was in view, and how wide, when its days were measured. */
  shown: string;
  width: number;
  /** The calendar moved on under it. */
  stranded: boolean;
  /** Read once at the lift, so that a frame reads no styles. */
  rtl: boolean;
  calm: boolean;
  lean: number;
  radius: number;
}

interface Shape {
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  rot?: number;
  pool?: boolean;
}

/** What the drag asks of the calendar. */
export interface DragHost {
  root: () => HTMLElement | null;
  face: () => HTMLElement | null;
  layer: () => HTMLElement | null;
  /** The class of a goo shape. */
  blob: string;
  /** Events a day lists before "+N more"; Infinity when it lists all. */
  max: () => number;
  /** Changes when other days come into view. */
  shown: () => string;
  /** Whether a day is one of those in view. */
  inView: (day: string) => boolean;
  announce: (what: "picked" | "over" | "dropped" | "cancelled", id: string, day: string) => void;
  /** An event left its place: draw the face, and close the list if it came from there. */
  pick: (id: string, fromList: boolean) => void;
  /** It was let go over another day. */
  move: (id: string, to: string) => void;
  end: () => void;
}

export interface Dragger {
  press: (id: string, from: string, el: HTMLElement, event: PointerEvent) => void;
  pickUp: (id: string, from: string, el: HTMLElement) => void;
  /** The event that was let go and waits for its place. */
  landing: () => string | null;
  /** After each render: flies into the place the app gave it, and draws the new face. */
  sync: (changed: boolean) => void;
  /** Keeps a finger that carries an event from scrolling what is under `el`. */
  block: (el: HTMLElement) => () => void;
  destroy: () => void;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const flag = (el: Element | null | undefined, name: string, on: boolean) =>
  el?.toggleAttribute(name, on);

export function createDrag(host: DragHost): Dragger {
  let drag: Drag | null = null;
  let raf = 0;
  let last = 0;
  let sizes: ResizeObserver | null = null;
  const blobs = new Map<string, HTMLElement>();

  /** How much a scaled ancestor draws the calendar: screen px for each of its own. */
  const zoom = () => {
    const root = host.root();
    if (!root?.offsetWidth) return 1;
    const { width } = root.getBoundingClientRect();
    // offsetWidth is rounded to whole px, so less than 1px apart is not a scale.
    return Math.abs(width - root.offsetWidth) < 1 ? 1 : width / root.offsetWidth;
  };
  /** A box on screen, in the calendar's own px. */
  const rel = (r: DOMRect): Box => {
    const o = host.root()?.getBoundingClientRect();
    const k = zoom();
    return {
      x: (r.left - (o?.left ?? 0)) / k,
      y: (r.top - (o?.top ?? 0)) / k,
      w: r.width / k,
      h: r.height / k,
    };
  };
  const find = (selector: string) => host.root()?.querySelector<HTMLElement>(selector) ?? null;
  const dayEl = (day: string) => `${DAY}[data-date="${day}"]`;
  const chipEl = (id: string) =>
    find(`${DAY} [data-event-id="${CSS.escape(id)}"]:not([data-leaving])`);
  const moreEl = (day: string) => find(`${dayEl(day)} ${MORE}`);
  /** An element the user can see and reach: not gone, not in a closed week. */
  const present = (el: HTMLElement | null | undefined) =>
    el?.isConnected && !el.closest("[inert]") ? el : null;
  const measure = (d: Drag) => {
    d.width = host.root()?.offsetWidth ?? 0;
    d.days.clear();
    for (const el of host.root()?.querySelectorAll<HTMLElement>(DAY) ?? []) {
      if (!el.closest("[inert]") && el.dataset.date) {
        d.days.set(el.dataset.date, rel(el.getBoundingClientRect()));
      }
    }
  };

  const go = () => {
    if (raf) return;
    last = 0;
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, last ? (now - last) / 1000 : 1 / 60));
      last = now;
      raf = frame(dt) ? 0 : requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  /** Where an event would go in a day: after what is there, over "+N more" when it is full. */
  const poolAt = (d: Drag, day: string): Omit<Pool, "h" | "on"> | null => {
    const list = find(`${dayEl(day)} ${LIST}`);
    if (!list) return null;
    const box = rel(list.getBoundingClientRect());
    const style = getComputedStyle(list);
    const start = Number.parseFloat(style.paddingLeft);
    const at = Math.min(list.querySelectorAll(SHOWN).length, host.max());
    return {
      day,
      x: box.x + start,
      y: box.y + Number.parseFloat(style.paddingTop) + at * (d.h + d.gap) - list.scrollTop,
      w: box.w - start - Number.parseFloat(style.paddingRight),
    };
  };

  const setOver = (d: Drag, day: string | null, quiet = false) => {
    if (d.over === day) return;
    if (d.over) flag(find(dayEl(d.over)), "data-over", false);
    d.over = day;
    for (const pool of d.pools) pool.on = false;
    if (day && (day !== d.from || d.torn)) {
      const at = poolAt(d, day);
      if (at) {
        const old = d.pools.find((pool) => pool.day === day);
        if (old) Object.assign(old, at, { on: true });
        else d.pools.push({ ...at, h: spring(), on: true });
      }
      flag(find(dayEl(day)), "data-over", true);
      // The pointer shows where it is; only keys need telling.
      if (!quiet && d.keyboard) host.announce("over", d.id, day);
    }
  };

  const tear = (d: Drag) => {
    if (d.torn) return;
    d.torn = true;
    flag(d.el, "data-gone", true);
    // The day it left gets a pool too, under what is left.
    if (d.over === d.from) {
      d.over = null;
      setOver(d, d.from, true);
    }
  };

  const onKey = (event: KeyboardEvent) => {
    const d = drag;
    if (d?.phase !== "carry") return;
    // Another calendar's keys are its own.
    const from = event.target as Node;
    const other = from instanceof Element && from.closest('[data-slot="event-calendar"]');
    if (other && other !== host.root()) return;
    if (event.key === "Escape") {
      event.preventDefault();
      // The popover under it stays open.
      event.stopPropagation();
      home(d);
      return;
    }
    if (!d.keyboard) return;
    const side = d.rtl ? -1 : 1;
    const moves: Record<string, number> = {
      ArrowLeft: -side,
      ArrowRight: side,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const step = moves[event.key];
    if (step !== undefined) {
      event.preventDefault();
      const to = toISODate(addDays(fromKey(d.over ?? d.from), step));
      if (host.inView(to)) setOver(d, to);
      go();
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      drop(d);
    } else if (event.key === "Tab") {
      event.preventDefault();
    }
  };

  const onScroll = () => go();

  const lift = (d: Drag) => {
    d.phase = "carry";
    const root = host.root();
    if (root) {
      const style = getComputedStyle(root);
      d.rtl = style.direction === "rtl";
      d.calm = reduced(root);
      d.lean = 6 * motionScale(root);
      // A new width moves the days under it.
      sizes = new ResizeObserver(() => refit(d));
      sizes.observe(root);
    }
    d.radius = Number.parseFloat(getComputedStyle(d.el).borderTopLeftRadius) || 0;
    d.shown = host.shown();
    measure(d);
    // Picked up with a key it keeps the focus, so it is not hidden: it closes up instead.
    if (!d.keyboard) flag(d.el, "data-lifted", true);
    else window.getSelection()?.removeAllRanges();
    if (!d.keyboard) document.documentElement.style.cursor = "grabbing";
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("scroll", onScroll, true);
    host.pick(d.id, !host.root()?.contains(d.el));
    setOver(d, d.from, true);
    if (d.keyboard) {
      tear(d);
      host.announce("picked", d.id, d.from);
    }
    go();
  };

  const begin = (id: string, from: string, el: HTMLElement, pointer: PointerEvent | null): Drag => {
    const screen = el.getBoundingClientRect();
    const box = rel(screen);
    const px = pointer?.clientX ?? screen.left + screen.width / 2;
    const py = pointer?.clientY ?? screen.top + screen.height / 2;
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    return {
      id,
      from,
      el,
      keyboard: !pointer,
      touch: !!pointer && pointer.pointerType !== "mouse",
      phase: "press",
      px,
      py,
      sx: px,
      sy: py,
      gx: (px - screen.left) / zoom(),
      gy: (py - screen.top) / zoom(),
      w: box.w,
      h: box.h,
      gap: Number.parseFloat(getComputedStyle(el).marginBottom) || 0,
      slot: box,
      x: spring(box.x),
      y: spring(box.y),
      rot: spring(),
      lift: spring(),
      t1x: spring(cx),
      t1y: spring(cy),
      t2x: spring(cx),
      t2y: spring(cy),
      torn: false,
      slotK: spring(1),
      over: null,
      to: null,
      pools: [],
      fly: null,
      days: new Map(),
      timer: 0,
      detach: () => {},
      shown: "",
      width: 0,
      stranded: false,
      rtl: false,
      calm: false,
      lean: 0,
      radius: 0,
    };
  };

  /** Let go: over a day, it goes there; anywhere else, or not torn off yet, back. */
  const drop = (d: Drag) => {
    const to = d.torn ? d.over : null;
    window.clearTimeout(d.timer);
    if (!to || to === d.from) {
      home(d);
      return;
    }
    d.phase = "wait";
    d.to = to;
    for (const pool of d.pools) pool.on = pool.day === to;
    host.announce("dropped", d.id, to);
    // Nothing changes: it goes back.
    d.timer = window.setTimeout(() => {
      if (drag === d && d.phase === "wait") home(d);
    }, WAIT);
    host.move(d.id, to);
    go();
  };

  /** Flies to `target`: a chip, or the "+N more" button, where it shrinks to a dot. */
  const flyTo = (d: Drag, target: HTMLElement, into: "chip" | "more") => {
    const box = rel(target.getBoundingClientRect());
    d.fly = {
      x0: d.x.p,
      y0: d.y.p,
      x1: box.x,
      y1: into === "chip" ? box.y : box.y + box.h / 2 - d.h / 2,
      w1: into === "chip" ? box.w : DROP,
      t: 0,
      into,
      el: target,
    };
    d.phase = "fly";
  };

  /** Its new place exists: fly into it, or into "+N more" when the day is full. */
  const land = (d: Drag) => {
    const chip = chipEl(d.id);
    const day = chip?.closest<HTMLElement>(DAY)?.dataset.date;
    if (chip && day === d.from) {
      home(d);
      return;
    }
    const target = chip ?? (d.to ? moreEl(d.to) : null);
    if (!target) {
      home(d);
      return;
    }
    window.clearTimeout(d.timer);
    flag(chip, "data-landing", true);
    // The pool sinks as it comes in: its real place may be higher up.
    for (const pool of d.pools) pool.on = false;
    flyTo(d, target, chip ? "chip" : "more");
    go();
  };

  const home = (d: Drag) => {
    window.clearTimeout(d.timer);
    d.phase = "home";
    for (const pool of d.pools) pool.on = false;
    if (d.over) flag(find(dayEl(d.over)), "data-over", false);
    const chip = present(chipEl(d.id));
    if (chip && chip !== d.el) {
      // It was picked from the "+N more" list.
      flag(d.el, "data-lifted", false);
      d.el = chip;
    }
    flag(d.el, "data-gone", false);
    flag(d.el, "data-lifted", true);
    if (!chip) {
      // Hidden behind "+N more": into that.
      const more = present(moreEl(d.from));
      if (more) flyTo(d, more, "more");
    }
    host.announce("cancelled", d.id, d.from);
    go();
  };

  /** Sends it home when other days are in view, and measures again when only the width changed. */
  const refit = (d: Drag) => {
    if (drag !== d || d.phase !== "carry") return;
    if (host.shown() !== d.shown) {
      d.stranded = true;
      home(d);
      return;
    }
    if (host.root()?.offsetWidth === d.width) return;
    measure(d);
    if (present(d.el)) {
      const box = rel(d.el.getBoundingClientRect());
      d.slot = { ...d.slot, x: box.x, y: box.y, w: box.w };
      d.w = box.w;
    }
    for (const pool of d.pools) Object.assign(pool, poolAt(d, pool.day));
    go();
  };

  const release = () => {
    sizes?.disconnect();
    sizes = null;
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("scroll", onScroll, true);
    document.documentElement.style.cursor = "";
  };

  const finish = (d: Drag) => {
    const { v: vx } = d.x;
    const { v: vy } = d.y;
    const into = d.fly?.into;
    const landed = into === "chip" ? d.fly?.el : d.phase === "home" && !into ? d.el : null;
    if (into === "more" && d.fly) bounce(d.fly.el);
    if (d.over) flag(find(dayEl(d.over)), "data-over", false);
    for (const el of [d.el, landed]) {
      flag(el, "data-lifted", false);
      flag(el, "data-gone", false);
      flag(el, "data-landing", false);
    }
    if (landed) plop(landed, vx, vy);
    drag = null;
    release();
    for (const blob of blobs.values()) blob.remove();
    blobs.clear();
    host.end();
    if (d.keyboard) {
      // After the render that took the face away.
      requestAnimationFrame(() => {
        // Sent home by a press elsewhere, say on Next: the focus stays there.
        if (d.stranded && document.activeElement !== document.body) return;
        const into = d.fly?.into === "more" && d.fly.el.isConnected ? d.fly.el : null;
        const to = chipEl(d.id) ?? into ?? moreEl(d.to ?? d.from) ?? d.el;
        to.focus({ preventScroll: true });
      });
    }
  };

  /** One frame of a drag. True when it is at rest. */
  const frame = (dt: number): boolean => {
    const d = drag;
    const root = host.root();
    if (!d || !root) return true;
    const origin = root.getBoundingClientRect();
    const k = zoom();
    const { calm } = d;
    let tx = d.x.p;
    let ty = d.y.p;
    if (d.phase === "carry") {
      if (d.keyboard) {
        const pool = d.pools.find((p) => p.on);
        if (pool) {
          tx = pool.x;
          ty = pool.y - 4;
        }
      } else {
        const cx = (d.px - origin.left) / k;
        const cy = (d.py - origin.top) / k;
        tx = cx - d.gx;
        ty = cy - d.gy;
        let over: string | null = null;
        for (const [day, box] of d.days) {
          if (cx >= box.x && cx < box.x + box.w && cy >= box.y && cy < box.y + box.h) over = day;
        }
        setOver(d, over);
        if (!d.torn) {
          const dx = tx - d.slot.x;
          const dy = ty - d.slot.y;
          // With less motion there is no taffy: it follows the pointer, and tears sooner.
          if (Math.hypot(dx, dy) * (calm ? 1 : RESIST) > TEAR) tear(d);
          else if (!calm) {
            tx = d.slot.x + dx * RESIST;
            ty = d.slot.y + dy * RESIST;
          }
        }
        // A pool close by pulls it in.
        const pool = d.pools.find((p) => p.on);
        if (pool && d.torn && !calm) {
          const distance = Math.hypot(tx - pool.x, ty - pool.y);
          const pull = 0.35 * (1 - clamp01(distance / (POOL_REACH * 2.2)));
          tx = lerp(tx, pool.x, pull);
          ty = lerp(ty, pool.y, pull);
        }
      }
    } else if (d.phase === "home" && present(d.el)) {
      const box = rel(d.el.getBoundingClientRect());
      tx = box.x;
      ty = box.y;
    }
    let done = false;
    const { lean } = d;
    substeps(dt, (h) => {
      if (d.phase === "fly" && d.fly) {
        // In without braking.
        const fly = d.fly;
        fly.t += h;
        const k = clamp01(fly.t / FLY);
        const e = k * k * (1.6 - 0.6 * k);
        const x = lerp(fly.x0, fly.x1, e);
        const y = lerp(fly.y0, fly.y1, e);
        d.x.v = (x - d.x.p) / h;
        d.y.v = (y - d.y.p) / h;
        d.x.p = x;
        d.y.p = y;
        if (k >= 1 || calm) done = true;
      } else if (calm) {
        d.x.p = tx;
        d.y.p = ty;
      } else if (d.phase === "home") {
        const damping = d.torn ? 34 : 20;
        stepSpring(d.x, tx, 520, damping, h);
        stepSpring(d.y, ty, 520, damping, h);
      } else {
        stepSpring(d.x, tx, 1300, 62, h);
        stepSpring(d.y, ty, 1300, 62, h);
      }
      stepSpring(d.t1x, d.x.p + d.w / 2, 520, 36, h);
      stepSpring(d.t1y, d.y.p + d.h / 2, 520, 36, h);
      stepSpring(d.t2x, d.t1x.p, 360, 30, h);
      stepSpring(d.t2y, d.t1y.p, 360, 30, h);
      stepSpring(d.rot, Math.max(-lean, Math.min(lean, d.x.v * 0.006)), 340, 26, h);
      stepSpring(d.lift, d.phase === "carry" ? 1 : 0, 300, 30, h);
      stepSpring(d.slotK, d.torn || d.phase === "fly" ? 0 : 1, 300, 34, h);
      for (const pool of d.pools) stepSpring(pool.h, pool.on ? d.h : 0, 380, 26, h);
    });
    d.pools = d.pools.filter((p) => p.on || p.h.p > 0.3 || Math.abs(p.h.v) > 2);
    if (
      d.phase === "home" &&
      // Nowhere to fly to: it is over at once.
      (calm || !present(d.el) || (springAtRest(d.x, tx, 0.4) && springAtRest(d.y, ty, 0.4)))
    ) {
      done = true;
    }
    draw(d);
    if (done) {
      finish(d);
      return true;
    }
    if (d.phase === "wait") return d.pools.length === 0;
    // Held still, everything settles, and the loop waits for the next move.
    return (
      d.phase === "carry" &&
      (calm ||
        (springAtRest(d.x, tx, 0.2) &&
          springAtRest(d.y, ty, 0.2) &&
          springAtRest(d.t2x, d.x.p + d.w / 2, 0.5) &&
          springAtRest(d.t2y, d.y.p + d.h / 2, 0.5) &&
          springAtRest(d.rot, 0, 0.1) &&
          springAtRest(d.lift, 1, 0.01) &&
          springAtRest(d.slotK, d.torn ? 0 : 1, 0.01) &&
          d.pools.every((p) => springAtRest(p.h, p.on ? d.h : 0))))
    );
  };

  /** The face (the event, crisp) and, under it, the goo layer (what is liquid). */
  const draw = (d: Drag) => {
    const face = host.face();
    if (!face) return;
    const fly = d.fly;
    const k = fly ? clamp01(fly.t / FLY) : 0;
    const toMore = fly?.into === "more";
    // Flying into "+N more", it becomes a drop.
    const w = fly ? lerp(d.w, toMore ? DROP : fly.w1, k) : d.w;
    const h = toMore ? lerp(d.h, DROP, k) : d.h;
    const lift = d.lift.p;
    const rot = d.rot.p;
    const x = d.x.p + (toMore ? (d.w - w) / 2 : 0);
    const y = d.y.p + (d.h - h) / 2 - lift * 2;
    const { calm, radius, rtl: start } = d;
    face.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${calm ? 0 : rot.toFixed(2)}deg)`;
    face.style.width = `${w.toFixed(2)}px`;
    face.style.height = `${h.toFixed(2)}px`;
    face.style.opacity = toMore ? String(1 - k * 0.85) : "";
    face.style.setProperty("--_lift", clamp01(lift).toFixed(3));
    const layer = host.layer();
    if (!layer || calm) return;
    const shapes: Shape[] = [{ key: "carry", x, y, w, h, r: Math.min(radius, h / 2), rot }];
    const sk = d.slotK.p;
    if (sk > 0.02) {
      // The place it came from, and the neck to it, thinning as it stretches.
      const sw = lerp(DROP, d.slot.w, sk * sk);
      const sh = d.h * Math.min(1, sk * 1.4);
      const sx = start ? d.slot.x + d.slot.w - sw : d.slot.x;
      shapes.push({
        key: "slot",
        x: sx,
        y: d.slot.y + (d.h - sh) / 2,
        w: sw,
        h: sh,
        r: Math.min(radius, sh / 2),
      });
      const neck = bridge(
        "neck",
        sx + sw / 2,
        d.slot.y + d.h / 2,
        x + w / 2,
        y + h / 2,
        (len) => lerp(16, 3, clamp01(len / (TEAR * 1.3))) * Math.min(1, sk * 1.5),
      );
      if (neck.w > 2) shapes.push(neck);
    }
    // The drops it trails.
    const t1 = 7 * Math.min(1, Math.hypot(d.t1x.p - (x + w / 2), d.t1y.p - (y + h / 2)) / 8);
    const t2 = 5.5 * Math.min(1, Math.hypot(d.t2x.p - (x + w / 2), d.t2y.p - (y + h / 2)) / 10);
    if (t1 > 2.5) {
      shapes.push({ key: "t1", x: d.t1x.p - t1, y: d.t1y.p - t1, w: t1 * 2, h: t1 * 2, r: t1 });
    }
    if (t2 > 2.5) {
      shapes.push({ key: "t2", x: d.t2x.p - t2, y: d.t2y.p - t2, w: t2 * 2, h: t2 * 2, r: t2 });
    }
    // The pools, and the pull of the one it is over.
    d.pools.forEach((pool, i) => {
      const ph = pool.h.p;
      if (ph < 0.3) return;
      const pw = lerp(DROP + 4, pool.w, Math.min(1, ph / d.h) ** 0.6);
      const left = start ? pool.x + pool.w - pw : pool.x;
      shapes.push({
        key: `pool${i}`,
        x: left,
        y: pool.y + (d.h - ph) / 2,
        w: pw,
        h: ph,
        r: Math.min(radius, ph / 2),
        pool: true,
      });
      if (!pool.on || d.phase === "fly") return;
      const ax = x + w / 2;
      const ay = y + h / 2;
      const bx = left + pw / 2;
      const by = pool.y + d.h / 2;
      const gap =
        Math.max(0, Math.abs(by - ay) - d.h) + Math.max(0, Math.abs(bx - ax) - (w + pw) / 2);
      if (gap < POOL_REACH && gap > 0.5) {
        const thick = lerp(12, 2, clamp01(gap / POOL_REACH)) * clamp01(ph / d.h);
        shapes.push({ ...bridge(`pull${i}`, ax, ay, bx, by, () => thick), pool: true });
      }
    });
    paint(layer, shapes);
  };

  /** A bar from one point to another, as a goo neck. */
  const bridge = (
    key: string,
    ax: number,
    ay: number,
    bx: number,
    by: number,
    thickness: (length: number) => number,
  ): Shape => {
    const length = Math.hypot(bx - ax, by - ay);
    const thick = thickness(length);
    return {
      key,
      x: (ax + bx) / 2 - length / 2,
      y: (ay + by) / 2 - thick / 2,
      w: length,
      h: thick,
      r: thick / 2,
      rot: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI,
    };
  };

  /** The layer is only as big as what is in it. */
  const paint = (layer: HTMLElement, shapes: Shape[]) => {
    let x0 = Number.POSITIVE_INFINITY;
    let y0 = Number.POSITIVE_INFINITY;
    let x1 = Number.NEGATIVE_INFINITY;
    let y1 = Number.NEGATIVE_INFINITY;
    for (const s of shapes) {
      const turned = s.rot ? Math.max(s.w, s.h) / 2 : 0;
      x0 = Math.min(x0, s.x - turned);
      y0 = Math.min(y0, s.y - turned);
      x1 = Math.max(x1, s.x + s.w + turned);
      y1 = Math.max(y1, s.y + s.h + turned);
    }
    Object.assign(layer.style, {
      left: `${(x0 - PAD).toFixed(1)}px`,
      top: `${(y0 - PAD).toFixed(1)}px`,
      width: `${(x1 - x0 + 2 * PAD).toFixed(1)}px`,
      height: `${(y1 - y0 + 2 * PAD).toFixed(1)}px`,
    });
    for (const [key, blob] of blobs) {
      if (!shapes.some((s) => s.key === key)) blob.style.display = "none";
    }
    for (const s of shapes) {
      let blob = blobs.get(s.key);
      if (!blob || blob.parentElement !== layer) {
        blob = document.createElement("div");
        blob.dataset.slot = "event-calendar-blob";
        blob.className = host.blob;
        layer.appendChild(blob);
        blobs.set(s.key, blob);
      }
      blob.toggleAttribute("data-pool", !!s.pool);
      Object.assign(blob.style, {
        display: "",
        transform: `translate(${(s.x - x0 + PAD).toFixed(2)}px,${(s.y - y0 + PAD).toFixed(2)}px)${s.rot ? ` rotate(${s.rot.toFixed(2)}deg)` : ""}`,
        width: `${Math.max(0, s.w).toFixed(2)}px`,
        height: `${Math.max(0, s.h).toFixed(2)}px`,
        borderRadius: `${s.r.toFixed(2)}px`,
      });
    }
  };

  const press = (id: string, from: string, el: HTMLElement, event: PointerEvent) => {
    if (drag || (event.pointerType === "mouse" && event.button !== 0)) return;
    const d = begin(id, from, el, event);
    drag = d;
    const move = (e: PointerEvent) => {
      if (drag !== d || e.pointerId !== event.pointerId) return;
      d.px = e.clientX;
      d.py = e.clientY;
      if (d.phase === "press") {
        const far = Math.hypot(e.clientX - d.sx, e.clientY - d.sy);
        if (far <= (d.touch ? 10 : 4)) return;
        // A finger that moves before the hold is scrolling.
        if (d.touch) abandon();
        else lift(d);
      } else go();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      d.detach();
      // Never lifted: a click, or a scroll.
      if (d.phase === "press") {
        abandon();
        return;
      }
      swallowClick();
      // Escape, or the calendar moving on, has sent it home already.
      if (drag !== d || d.phase !== "carry") return;
      // One last frame: a quick drag may end before the loop has seen where it went.
      d.px = e.clientX;
      d.py = e.clientY;
      frame(1 / 60);
      if (e.type === "pointercancel") home(d);
      else drop(d);
    };
    const abandon = () => {
      window.clearTimeout(d.timer);
      drag = null;
      d.detach();
    };
    // The listeners are this press's own: a later press never takes them off.
    d.detach = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    if (d.touch) {
      d.timer = window.setTimeout(() => {
        if (drag === d && d.phase === "press") lift(d);
      }, HOLD);
    }
  };

  /** A drag that ends on what it started on is not a click on it. */
  const swallowClick = () => {
    const stop = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("click", stop, { capture: true, once: true });
    window.setTimeout(() => window.removeEventListener("click", stop, true));
  };

  return {
    press,
    pickUp(id, from, el) {
      if (drag) return;
      drag = begin(id, from, el, null);
      lift(drag);
    },
    landing: () => (drag?.phase === "wait" ? drag.id : null),
    sync(changed) {
      const d = drag;
      if (!d || d.phase === "press") return;
      if (d.phase === "wait" && changed) land(d);
      else refit(d);
      draw(d);
    },
    block(el) {
      const stop = (e: TouchEvent) => {
        if (drag && drag.phase !== "press" && e.cancelable) e.preventDefault();
      };
      el.addEventListener("touchmove", stop, { passive: false });
      return () => el.removeEventListener("touchmove", stop);
    },
    destroy() {
      cancelAnimationFrame(raf);
      raf = 0;
      if (drag) window.clearTimeout(drag.timer);
      drag?.detach();
      drag = null;
      release();
    },
  };
}
