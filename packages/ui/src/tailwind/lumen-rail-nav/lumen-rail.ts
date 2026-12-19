// Generated from components/lumen-rail-nav by scripts/build-tailwind.ts; do not edit.
/**
 * The rail of Lumen Rail Nav: one hairline through every stop (a group label on the outer rail, a
 * link on the inner one), and a point of light on the current link. Pick another link and the
 * light rides the rail's own path to it on a spring: a lit tail stretches behind it with its speed,
 * the stops it passes glint, a few sparks drift off, and the new row flares softly when it lands.
 * A slab, a soft wash of the accent, sits behind the current row and moves with the light, so the
 * current row shows on every frame. While the light rests, a few motes rise from its dot (CSS
 * animations, started by data-idle on the tree). Framework-free; the React parts render the markup.
 *
 * Geometry is read from the DOM (x from the root's --_r0 and --_r1, y from the rows), the rail is
 * one SVG path, and the light is a length along it. Frames run only while the light travels or
 * sparks live. The layer is mirrored in CSS for right-to-left text, so x is always from the left.
 */

import { clamp, round, type Segment, segLength, svgEl, toPath } from "../lib/rail-path";
import { prefersReducedMotion } from "../lib/reduced-motion";
import { lumenRailNavSlots } from "./lumen-rail-nav-variants";

export interface LumenRail {
  destroy(): void;
}

export const LABEL = '[data-slot="lumen-rail-nav-group-label"]';
export const LINK = '[data-slot="lumen-rail-nav-link"]';
const STOP = `:is(${LABEL}, ${LINK})`;

// The light's spring (a little under critical, so it settles without a visible bounce), and its tail.
const STIFFNESS = 200;
const DAMPING = 27;
/** The lit stretch of rail behind the light at rest, in px. */
const REST = 26;
/** Tail px per px/s of speed, and the longest tail a travel adds. */
const STRETCH = 0.085;
const MAX_STRETCH = 90;
/** Three lit windows, each shorter than the last: the rail brightens toward the light. */
const WINDOWS = [1, 0.62, 0.3];
/** Travel between sparks, and the most alive at once. */
const SPARK_EVERY = 46;
const MAX_SPARKS = 10;
/** How far the canvas reaches past the tree on every side; the CSS has the same number. */
const BLEED = 24;

/** A row's box in the layer's own px: x is from the layer's left, which is mirrored for rtl. */
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Stop {
  el: HTMLElement;
  group: boolean;
  box: Box;
  /** Arc length along the rail. */
  at: number;
  x: number;
  y: number;
  node: SVGGElement;
  glint: SVGCircleElement;
  lit: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  r: number;
}

const number = (value: string, fallback: number) => {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
};
/** In forced colors there is no light to draw. */
const forcedColors = () => window.matchMedia("(forced-colors: active)").matches;
/** The motes at rest: how far each drifts sideways, when it starts, and how long it takes. */
const MOTES = [
  { drift: -3, delay: 0, duration: 3 },
  { drift: 2, delay: 1.1, duration: 3.4 },
  { drift: 0.5, delay: 2, duration: 2.7 },
];
const disabled = (el: Element) => el.matches(':disabled, [aria-disabled="true"], [data-disabled]');

export function createLumenRail(
  tree: HTMLElement,
  svg: SVGSVGElement,
  canvas: HTMLCanvasElement,
  flare: HTMLElement,
  slab: HTMLElement,
): LumenRail {
  // The SVG's parts; the markup stays out of React so redraws never re-render.
  svg.replaceChildren();
  const base = svg.appendChild(svgEl("path", { class: lumenRailNavSlots.railBase }));
  const nodeLayer = svg.appendChild(svgEl("g", { class: lumenRailNavSlots.railNodes }));
  const active = svg.appendChild(svgEl("g", { class: lumenRailNavSlots.railActive }));
  const lit = WINDOWS.map(() =>
    active.appendChild(svgEl("path", { class: lumenRailNavSlots.railLit })),
  );
  // Circles sit at 0,0 of a translated group, so CSS and WAAPI scale them about their centre.
  const light = active.appendChild(svgEl("g", {}));
  light.appendChild(svgEl("circle", { class: lumenRailNavSlots.railHalo, r: "11" }));
  light.appendChild(svgEl("circle", { class: lumenRailNavSlots.railBloom, r: "6.5" }));
  for (const mote of MOTES) {
    const dot = light.appendChild(svgEl("circle", { class: lumenRailNavSlots.railMote, r: "1" }));
    dot.style.setProperty("--_drift", `${mote.drift}px`);
    dot.style.setProperty("--_late", `${mote.delay}s`);
    dot.style.setProperty("--_for", `${mote.duration}s`);
  }
  const core = light.appendChild(svgEl("circle", { class: lumenRailNavSlots.railCore, r: "3.5" }));
  const ctx = canvas.getContext("2d");

  const stopsOf = new Map<HTMLElement, Stop>();
  let stops: Stop[] = [];
  let rows: Stop[] = [];
  let rails = [9, 22];
  let total = 0;
  /** SVG's own length over ours, so a length of ours lands on the same point. */
  let k = 1;
  let target: HTMLElement | null = null;
  let placed = false;

  // The light: a length along the rail, its speed, and where it is headed.
  let head = 0;
  let vel = 0;
  let goal = 0;
  let up = REST;
  let down = 0;
  let landed = true;
  let travelled = 0;
  let last = 0;
  let frame = 0;
  let fade = 0;
  let fading = false;
  let sparkGlow = 1;
  let sparks: Spark[] = [];
  let sparkColor = "";
  let flarePlay: Animation | null = null;
  let onScreen = false;
  let slabW = Number.NaN;
  let slabH = Number.NaN;

  // Geometry is in the tree's own px: client rects are divided by the tree's scale, so a scaled
  // ancestor (a zoomed preview, a dialog growing in) still gets the rail drawn where rows are.
  let top0 = 0;
  let scale = 1;
  function locate(): void {
    const box = tree.getBoundingClientRect();
    top0 = box.top;
    scale = (tree.offsetHeight && box.height / tree.offsetHeight) || 1;
  }
  /** The tree's left and width in px, and its direction: read once for all the boxes of a measure. */
  interface Frame {
    left: number;
    width: number;
    rtl: boolean;
  }
  const frameOf = (): Frame => {
    const outer = tree.getBoundingClientRect();
    return {
      left: outer.left,
      width: outer.width / scale,
      rtl: getComputedStyle(tree).direction === "rtl",
    };
  };

  /** An element's box in the layer: the layer is mirrored for right to left, so x counts from its left. */
  function layerBox(el: Element, frame: Frame): Box {
    const r = el.getBoundingClientRect();
    const w = r.width / scale;
    const left = (r.left - frame.left) / scale;
    return {
      x: frame.rtl ? frame.width - left - w : left,
      y: (r.top - top0) / scale,
      w,
      h: r.height / scale,
    };
  }

  const middle = (el: Element) => {
    const r = el.getBoundingClientRect();
    return ((r.top + r.bottom) / 2 - top0) / scale;
  };

  const setting = (name: string, fallback: number) =>
    number(getComputedStyle(tree).getPropertyValue(name), fallback);

  function measure(): void {
    rails = [setting("--_r0", rails[0] ?? 9), setting("--_r1", rails[1] ?? 22)];
    locate();
    const frame = frameOf();
    const els = [...tree.querySelectorAll<HTMLElement>(STOP)];
    const here = new Set(els);
    for (const [el, stop] of stopsOf) {
      if (!here.has(el)) {
        stop.node.remove();
        stopsOf.delete(el);
      }
    }
    const segs: Segment[] = [];
    let at = 0;
    let prev: Stop | null = null;
    stops = els.map((el) => {
      const group = el.matches(LABEL);
      let stop = stopsOf.get(el);
      if (!stop) {
        // Made as it is drawn, so a dot never fades in from the rail's corner.
        const node = nodeLayer.appendChild(svgEl("g", { class: lumenRailNavSlots.railNode }));
        const glint = node.appendChild(
          svgEl("circle", { class: lumenRailNavSlots.railGlint, r: "3.25" }),
        );
        node.appendChild(svgEl("circle", { class: lumenRailNavSlots.railDot, r: "3.25" }));
        if (group) node.setAttribute("data-group", "");
        stop = {
          el,
          group,
          box: { x: 0, y: 0, w: 0, h: 0 },
          at: 0,
          x: 0,
          y: 0,
          node,
          glint,
          lit: false,
        };
        stopsOf.set(el, stop);
      }
      stop.x = rails[group ? 0 : 1] ?? 0;
      stop.y = middle(el);
      stop.box = layerBox(el, frame);
      if (prev) {
        const seg: Segment =
          prev.x === stop.x
            ? { t: "V", x: stop.x, y0: prev.y, y1: stop.y }
            : { t: "C", x0: prev.x, y0: prev.y, x1: stop.x, y1: stop.y };
        segs.push(seg);
        at += segLength(seg);
      }
      stop.at = at;
      stop.node.setAttribute("transform", `translate(${round(stop.x)} ${round(stop.y)})`);
      stop.node.toggleAttribute("data-disabled", !group && disabled(el));
      stop.node.toggleAttribute("data-hot", el.hasAttribute("data-glide-active"));
      prev = stop;
      return stop;
    });
    total = at;
    rows = stops.filter((stop) => !stop.group);
    const d = toPath(segs) || (stops[0] ? `M${round(stops[0].x)} ${round(stops[0].y)}` : "");
    base.setAttribute("d", d);
    for (const path of lit) path.setAttribute("d", d);
    k = total > 0 ? base.getTotalLength() / total : 1;
  }

  const stopOf = (el: HTMLElement | null) => (el ? stopsOf.get(el) : undefined);
  const pointAt = (length: number) => base.getPointAtLength(clamp(length, 0, total) * k);

  /** Draws the light, its lit windows, and which stops they light. */
  function render(): void {
    const p = pointAt(head);
    light.setAttribute("transform", `translate(${round(p.x)} ${round(p.y)})`);
    placeSlab(p.y);
    WINDOWS.forEach((f, i) => {
      const a = clamp(head - up * f, 0, total);
      const b = clamp(head + down * f, 0, total);
      lit[i]?.setAttribute(
        "stroke-dasharray",
        `${(b - a).toFixed(2)} ${(total * 2 + 20).toFixed(2)}`,
      );
      lit[i]?.setAttribute("stroke-dashoffset", (-a).toFixed(2));
    });
    for (const stop of stops) {
      const on = stop.at >= head - up - 0.5 && stop.at <= head + down + 0.5;
      if (on !== stop.lit) {
        stop.lit = on;
        stop.node.toggleAttribute("data-lit", on);
      }
    }
  }

  /** The slab goes where the light is: the row's box, or between two rows' boxes while it passes. */
  function placeSlab(y: number): void {
    const first = rows[0];
    const lastRow = rows.at(-1);
    if (!first || !lastRow) return;
    let a = first;
    let b = first;
    let t = 0;
    if (y >= lastRow.y) {
      a = b = lastRow;
    } else if (y > first.y) {
      for (let i = 1; i < rows.length; i++) {
        const prev = rows[i - 1];
        const next = rows[i];
        if (prev && next && y <= next.y) {
          a = prev;
          b = next;
          break;
        }
      }
      t = b.y > a.y ? (y - a.y) / (b.y - a.y) : 0;
    }
    const lerp = (from: number, to: number) => from + (to - from) * t;
    slab.style.transform = `translate(${lerp(a.box.x, b.box.x).toFixed(2)}px, ${lerp(a.box.y, b.box.y).toFixed(2)}px)`;
    const w = Math.round(lerp(a.box.w, b.box.w) * 100) / 100;
    const h = Math.round(lerp(a.box.h, b.box.h) * 100) / 100;
    if (w !== slabW) {
      slabW = w;
      slab.style.inlineSize = `${w}px`;
    }
    if (h !== slabH) {
      slabH = h;
      slab.style.blockSize = `${h}px`;
    }
  }

  /** The light and the slab show, or fade out together. */
  function show(on: boolean): void {
    active.toggleAttribute("data-on", on);
    slab.toggleAttribute("data-on", on);
    rest();
  }

  /** The motes rise only while the light rests, the nav is on screen, and nothing asks for stillness. */
  function rest(): void {
    const calm =
      tree.hasAttribute("data-motes") &&
      active.hasAttribute("data-on") &&
      !frame &&
      !fading &&
      !sparks.length &&
      onScreen &&
      glow() > 0 &&
      motion() > 0 &&
      !still() &&
      !forcedColors();
    tree.toggleAttribute("data-idle", calm);
  }

  function glint(stop: Stop, size: number, peak: number): void {
    if (prefersReducedMotion()) return;
    stop.glint.animate(
      [
        { transform: "scale(1)", opacity: peak },
        { transform: `scale(${size})`, opacity: 0 },
      ],
      { duration: 560, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }

  /** Light intensity, motion scale, and whether the rail is drawn in system colors. */
  const glow = () => clamp(setting("--ow-glow", 1), 0, 1);
  const motion = () => Math.max(0, setting("--ow-motion-scale", 1));
  const still = () => prefersReducedMotion() || motion() <= 0;

  // Sparks are circles on a small canvas, kept only while some are alive.
  function spark(count: number, spread: boolean): void {
    const g = glow();
    sparkGlow = g;
    if (!ctx || g <= 0 || still() || forcedColors()) return;
    if (!sparks.length) {
      canvas.setAttribute("data-on", "");
      sparkColor = getComputedStyle(canvas).color;
      const q = (window.devicePixelRatio || 1) * scale;
      canvas.width = Math.round((tree.offsetWidth + BLEED * 2) * q);
      canvas.height = Math.round((tree.offsetHeight + BLEED * 2) * q);
      ctx.setTransform(q, 0, 0, q, 0, 0);
    }
    const p = pointAt(head);
    const q = pointAt(head + 1);
    const tx = q.x - p.x;
    const ty = q.y - p.y;
    const m = motion();
    for (let i = 0; i < count && sparks.length < MAX_SPARKS; i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      // Mostly sideways off the rail; a burst fans out all around.
      const angle = spread ? ((i + Math.random()) / count) * Math.PI * 2 : 0;
      const drift = (11 + Math.random() * 15) * m;
      const vx = spread ? Math.cos(angle) * drift : -ty * side * drift - tx * 6 * m;
      const vy = spread ? Math.sin(angle) * drift : tx * side * drift - ty * 6 * m;
      sparks.push({
        x: p.x,
        y: p.y,
        vx,
        vy,
        age: 0,
        life: 0.5 + Math.random() * 0.4,
        r: 0.8 + Math.random() * 0.8,
      });
    }
  }

  function drawSparks(dt: number): void {
    if (!ctx) return;
    const g = sparkGlow;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = sparkColor;
    for (const s of sparks) s.age += dt;
    sparks = sparks.filter((s) => s.age < s.life);
    for (const s of sparks) {
      const t = s.age / s.life;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 1 - 1.6 * dt;
      s.vy *= 1 - 1.6 * dt;
      const a = (1 - t) * (1 - t) * g;
      ctx.globalAlpha = a * 0.22;
      ctx.beginPath();
      ctx.arc(s.x + BLEED, s.y + BLEED, s.r * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(s.x + BLEED, s.y + BLEED, s.r * (1 - t * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    if (!sparks.length) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.removeAttribute("data-on");
    }
  }

  /** The soft flare across the row the light lands on, in the box the slab uses, wherever the nav is now. */
  function flareRow({ box: { x, y, w, h } }: Stop): void {
    const g = glow();
    if (g <= 0 || forcedColors()) return;
    flare.style.inlineSize = `${round(w)}px`;
    flare.style.blockSize = `${round(h)}px`;
    const at = `translate(${round(x)}px, ${round(y)}px)`;
    const reduce = still();
    // One flare at a time: a new one replaces the running one, which never hides it afterwards.
    stopFlare();
    flare.setAttribute("data-on", "");
    const play = flare.animate(
      reduce
        ? [
            { transform: at, opacity: 0 },
            { transform: at, opacity: g, offset: 0.3 },
            { transform: at, opacity: 0 },
          ]
        : [
            { transform: `${at} scaleX(0.1)`, opacity: 0 },
            { transform: `${at} scaleX(${0.5 + 0.2 * motion()})`, opacity: g, offset: 0.3 },
            { transform: `${at} scaleX(1)`, opacity: 0 },
          ],
      { duration: 760, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    // Shown only while it plays, so it is never behind a row's text at rest.
    flarePlay = play;
    const done = () => {
      if (flarePlay !== play) return;
      flarePlay = null;
      flare.removeAttribute("data-on");
    };
    play.onfinish = done;
    play.oncancel = done;
  }

  /** Lets the running flare finish at once, so a replaced one never cuts off. */
  function stopFlare(): void {
    const play = flarePlay;
    flarePlay = null;
    if (!play) {
      flare.removeAttribute("data-on");
      return;
    }
    play.updatePlaybackRate(6);
    const done = () => {
      if (!flarePlay) flare.removeAttribute("data-on");
    };
    play.onfinish = done;
    play.oncancel = done;
  }

  function land(): void {
    landed = true;
    const stop = stopOf(target);
    if (!stop) return;
    // Under reduced motion only the row's flare plays, and it only fades.
    if (!still()) {
      core.animate([{ transform: "scale(1.55)" }, { transform: "scale(1)" }], {
        duration: 460,
        easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      });
      glint(stop, 3.2, 0.7 * glow());
      spark(4, true);
    }
    flareRow(stop);
  }

  function step(now: number): void {
    frame = 0;
    const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
    last = now;
    const moving = head !== goal || vel !== 0;
    if (moving) {
      const before = head;
      // Two substeps keep the stiff spring stable on a slow frame.
      for (let i = 0; i < 2; i++) {
        vel += (STIFFNESS * (goal - head) - DAMPING * vel) * (dt / 2);
        head += vel * (dt / 2);
      }
      // The light never leaves the rail.
      head = clamp(head, 0, total);
      travelled += Math.abs(head - before);
      for (const stop of stops) {
        const crossed =
          (stop.at > before && stop.at <= head) || (stop.at < before && stop.at >= head);
        if (crossed && stop.at !== goal) glint(stop, 2.6, 0.55 * glow());
      }
      if (travelled >= SPARK_EVERY) {
        travelled %= SPARK_EVERY;
        spark(1, false);
      }
      if (!landed && Math.abs(goal - head) < 3) land();
    }
    // The tail stretches with speed on the side it trails; at rest it is the short lit stretch.
    const speed = Math.abs(vel) * STRETCH * motion();
    const trail = Math.min(MAX_STRETCH, speed);
    const upTo = vel >= 0 ? REST + trail : REST * Math.max(0, 1 - Math.abs(vel) / 120);
    const downTo = vel < 0 ? trail : 0;
    const ease = 1 - Math.exp(-dt / 0.07);
    up += (upTo - up) * ease;
    down += (downTo - down) * ease;
    const settled =
      Math.abs(goal - head) < 0.15 && Math.abs(vel) < 2 && Math.abs(up - REST) < 0.3 && down < 0.3;
    if (settled) {
      head = goal;
      vel = 0;
      up = REST;
      down = 0;
    }
    render();
    if (sparks.length) drawSparks(dt);
    if (!settled || sparks.length) frame = requestAnimationFrame(step);
    else rest();
  }

  function run(): void {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }

  /** Puts the light on `length` with nothing moving. */
  function put(length: number): void {
    cancelAnimationFrame(frame);
    frame = 0;
    head = goal = length;
    vel = 0;
    up = REST;
    down = 0;
    render();
  }

  function goTo(row: HTMLElement | null): void {
    // The first draw is simply there: the light, the dots, and the lit stretch. A nav mounted on
    // the client would otherwise fade all of them in.
    const first = !placed;
    placed = true;
    const was = active.hasAttribute("data-on");
    target = row;
    const stop = stopOf(row);
    clearTimeout(fade);
    fading = false;
    if (!row || !stop) {
      stopFlare();
      show(false);
      return;
    }
    if (first) tree.setAttribute("data-instant", "");
    try {
      if (first) {
        put(stop.at);
        show(true);
      } else if (!was) {
        // A current link that arrives with none before it appears where it is.
        put(stop.at);
        show(true);
        land();
        if (sparks.length) run();
      } else if (still()) {
        // The light and the slab fade out at the old link and in at the new one.
        stopFlare();
        fading = true;
        show(false);
        fade = window.setTimeout(() => {
          fading = false;
          put(stop.at);
          show(true);
          land();
        }, 180);
      } else {
        // Only the row the light lands on flares.
        stopFlare();
        goal = stop.at;
        landed = false;
        travelled = 0;
        run();
        rest();
      }
    } finally {
      if (first) {
        // Settle the styles while transitions are off, then let them back.
        void getComputedStyle(tree).opacity;
        tree.removeAttribute("data-instant");
      }
    }
  }

  const findTarget = () => tree.querySelector<HTMLElement>(`${LINK}[data-current]`);

  /** After the layout changed: the stops moved, so the light goes where its link now is. */
  function relayout(): void {
    measure();
    const stop = stopOf(target);
    if (!stop) return;
    if (frame) goal = stop.at;
    else if (!fading) put(stop.at);
  }

  const sizes = new ResizeObserver(() => relayout());
  sizes.observe(tree);
  const mutations = new MutationObserver((records) => {
    let layout = false;
    for (const r of records) {
      if (r.type === "childList") layout = true;
      else if (r.attributeName === "data-glide-active" && r.target instanceof HTMLElement) {
        stopOf(r.target)?.node.toggleAttribute(
          "data-hot",
          r.target.hasAttribute("data-glide-active"),
        );
      } else if (r.attributeName === "aria-disabled" && r.target instanceof HTMLElement) {
        stopOf(r.target)?.node.toggleAttribute("data-disabled", disabled(r.target));
      }
    }
    if (layout) relayout();
    const next = findTarget();
    if (next !== target) goTo(next);
  });
  mutations.observe(tree, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["data-current", "data-glide-active", "aria-disabled"],
  });

  // The motes wait for the nav to be on screen, and follow the options and media that stop them.
  const visibility = new IntersectionObserver((entries) => {
    onScreen = entries.at(-1)?.isIntersecting ?? false;
    rest();
  });
  visibility.observe(tree);
  const options = new MutationObserver(() => rest());
  options.observe(tree, { attributes: true, attributeFilter: ["data-motes", "style", "class"] });
  if (tree.parentElement) {
    options.observe(tree.parentElement, { attributes: true, attributeFilter: ["style", "class"] });
  }
  const media = [
    window.matchMedia("(prefers-reduced-motion: reduce)"),
    window.matchMedia("(forced-colors: active)"),
  ];
  const onMedia = () => rest();
  for (const query of media) query.addEventListener("change", onMedia);

  measure();
  goTo(findTarget());
  // The script's rail replaces the resting one CSS draws until now.
  tree.setAttribute("data-rail", "");

  return {
    destroy() {
      cancelAnimationFrame(frame);
      clearTimeout(fade);
      stopFlare();
      sizes.disconnect();
      mutations.disconnect();
      visibility.disconnect();
      options.disconnect();
      for (const query of media) query.removeEventListener("change", onMedia);
      tree.removeAttribute("data-idle");
      slab.removeAttribute("data-on");
      svg.replaceChildren();
      canvas.removeAttribute("data-on");
      tree.removeAttribute("data-rail");
    },
  };
}
