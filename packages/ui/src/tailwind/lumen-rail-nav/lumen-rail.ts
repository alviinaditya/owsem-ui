// Generated from components/lumen-rail-nav by scripts/build-tailwind.ts; do not edit.
/**
 * The rail of Lumen Rail Nav: one hairline through every stop (a group label on the outer rail, a
 * link on the inner one), and a point of light on the current link. Pick another link and the
 * light rides the rail's own path to it on a spring: a lit tail stretches behind it with its speed,
 * the stops it passes glint, a few sparks drift off, and the new row flares softly when it lands.
 * Framework-free; the React parts render the markup.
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

interface Stop {
  el: HTMLElement;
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
const disabled = (el: Element) => el.matches(':disabled, [aria-disabled="true"], [data-disabled]');

export function createLumenRail(
  tree: HTMLElement,
  svg: SVGSVGElement,
  canvas: HTMLCanvasElement,
  flare: HTMLElement,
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
  const core = light.appendChild(svgEl("circle", { class: lumenRailNavSlots.railCore, r: "3.5" }));
  const ctx = canvas.getContext("2d");

  const stopsOf = new Map<HTMLElement, Stop>();
  let stops: Stop[] = [];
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

  // Geometry is in the tree's own px: client rects are divided by the tree's scale, so a scaled
  // ancestor (a zoomed preview, a dialog growing in) still gets the rail drawn where rows are.
  let top0 = 0;
  let scale = 1;
  function locate(): void {
    const box = tree.getBoundingClientRect();
    top0 = box.top;
    scale = (tree.offsetHeight && box.height / tree.offsetHeight) || 1;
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
        stop = { el, at: 0, x: 0, y: 0, node, glint, lit: false };
        stopsOf.set(el, stop);
      }
      stop.x = rails[group ? 0 : 1] ?? 0;
      stop.y = middle(el);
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

  /** The soft flare across the row the light lands on. */
  function flareRow(row: HTMLElement): void {
    const g = glow();
    if (g <= 0 || forcedColors()) return;
    const box = tree.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    const x = (r.left - box.left) / scale;
    const y = (r.top - box.top) / scale;
    flare.style.inlineSize = `${round(r.width / scale)}px`;
    flare.style.blockSize = `${round(r.height / scale)}px`;
    const at = `translate(${round(x)}px, ${round(y)}px)`;
    const reduce = still();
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
    const done = () => flare.removeAttribute("data-on");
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
    flareRow(stop.el);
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
      active.removeAttribute("data-on");
      return;
    }
    if (first) tree.setAttribute("data-instant", "");
    try {
      if (first) {
        put(stop.at);
        active.setAttribute("data-on", "");
      } else if (!was) {
        // A current link that arrives with none before it appears where it is.
        put(stop.at);
        active.setAttribute("data-on", "");
        land();
        if (sparks.length) run();
      } else if (still()) {
        // The light fades out at the old link and in at the new one.
        active.removeAttribute("data-on");
        fading = true;
        fade = window.setTimeout(() => {
          fading = false;
          put(stop.at);
          active.setAttribute("data-on", "");
          land();
        }, 180);
      } else {
        goal = stop.at;
        landed = false;
        travelled = 0;
        run();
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

  measure();
  goTo(findTarget());
  // The script's rail replaces the resting one CSS draws until now.
  tree.setAttribute("data-rail", "");

  return {
    destroy() {
      cancelAnimationFrame(frame);
      clearTimeout(fade);
      sizes.disconnect();
      mutations.disconnect();
      svg.replaceChildren();
      canvas.removeAttribute("data-on");
      tree.removeAttribute("data-rail");
    },
  };
}
