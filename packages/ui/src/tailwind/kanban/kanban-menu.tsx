// Generated from components/kanban by scripts/build-tailwind.ts; do not edit.
"use client";

import { type ReactElement, type RefObject, useId, useRef } from "react";
import { cn } from "../lib/cn";
import { GooFilter } from "../lib/goo";
import { prefersReducedMotion } from "../lib/reduced-motion";
import { spring, stepSpring, substeps } from "../lib/spring";
import { useBeforePaint } from "../lib/use-before-paint";
import { IconButton } from "../button/button";
import {
  MenuCheckboxItem,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuPortal,
  MenuPositioner,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRoot,
  MenuSeparator,
  MenuTrigger,
} from "../menu/menu";
import { ICONS } from "./kanban-icons";
import { clamp, easeIn, easeOut, sample, type Tween, tween } from "./kanban-motion";
import type { KanbanMenuItem } from "./kanban-types";
import { kanbanSlots } from "./kanban-variants";

export function Glyph({ d }: { d: string }): ReactElement {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

function More(): ReactElement {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
      <circle cx="3.5" cy="8" r="1.35" />
      <circle cx="8" cy="8" r="1.35" />
      <circle cx="12.5" cy="8" r="1.35" />
    </svg>
  );
}

/** The neck between the button's circle and the panel, as the goo draws it when it rests. */
function neck(cx: number, cy: number, r: number, edge: number, down: 1 | -1): string {
  const near = cy + down * r * 0.64;
  const mid = (cy + down * r + edge) / 2;
  const half = r * 0.77;
  return [
    `M${cx - half} ${near}`,
    `Q${cx - r * 0.3} ${mid} ${cx - r * 1.15} ${edge + down}`,
    `L${cx + r * 1.15} ${edge + down}`,
    `Q${cx + r * 0.3} ${mid} ${cx + half} ${near}`,
    "Z",
  ].join(" ");
}

/**
 * The menu pours out of its button: the button fills in, a drop runs down out of it and spreads
 * into the panel, the goo keeping the two joined, then the entries fade in. Closing runs it back.
 * The goo is drawn only while it moves; at rest the joint is a plain shape.
 */
function Pour({
  open,
  trigger,
  popup,
}: {
  open: boolean;
  trigger: RefObject<HTMLButtonElement | null>;
  popup: RefObject<HTMLDivElement | null>;
}): ReactElement {
  const id = `kanban-pour-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const root = useRef<HTMLSpanElement>(null);
  const state = useRef({ ph: spring(0), pw: spring(0), bs: 0, fade: 0 });

  useBeforePaint(() => {
    const el = root.current;
    const panel = popup.current;
    const positioner = el?.parentElement;
    const button = trigger.current;
    if (!el || !panel || !positioner || !button) return;
    if (prefersReducedMotion() || window.matchMedia("(forced-colors: active)").matches) return;
    const part = <E extends Element>(name: string) =>
      el.querySelector(`[data-slot="kanban-pour-${name}"]`) as E;
    const layer = part<HTMLElement>("goo");
    const [circle, sheet] = layer.children as unknown as [HTMLElement, HTMLElement];
    const bud = part<SVGSVGElement>("bud");
    const [disc, joint] = bud.children as unknown as [SVGCircleElement, SVGPathElement];
    const dots = part<HTMLElement>("dots");
    const s = state.current;
    let clock = 0;
    let last = 0;
    let raf = 0;
    let tail: Tween | undefined; // the button emptying, once the drop is back
    const fill = tween([s.bs, 1], 0, 0.12, easeOut);
    const show = tween([s.fade, open ? 1 : 0], open ? 0.16 : 0, open ? 0.16 : 0.08, easeOut);
    // Base UI keeps the popup until its animations end; this one ends when the drop is back.
    const hold = open
      ? undefined
      : panel.animate([{ "--_hold": 0 }, { "--_hold": 1 }], { duration: 10000, fill: "forwards" });

    const set = (mode: "moving" | "rest") => {
      positioner.dataset.pour = mode;
    };
    const draw = () => {
      const P = positioner.getBoundingClientRect();
      const T = button.getBoundingClientRect();
      // Screen px to the menu's own, in case a scaled box holds it.
      const k = P.width / positioner.offsetWidth || 1;
      const d = Math.max(T.width, T.height) / k;
      const cl = (T.left + T.width / 2 - P.left) / k - d / 2;
      const ct = (T.top + T.height / 2 - P.top) / k - d / 2;
      const W = panel.offsetWidth;
      const H = panel.offsetHeight;
      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
      const left = lerp(cl, 0, s.pw.p);
      const top = lerp(ct, 0, s.ph.p);
      const w = Math.max(0, lerp(cl + d, W, s.pw.p) - left);
      const h = Math.max(0, lerp(ct + d, H, s.ph.p) - top);
      const radius = Number.parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0;
      // The layer covers the button and the panel, with room for the blur.
      const x0 = Math.min(cl, 0) - 30;
      const y0 = Math.min(ct, 0) - 30;
      layer.style.transform = `translate(${x0}px, ${y0}px)`;
      layer.style.width = `${Math.max(cl + d, W) + 30 - x0}px`;
      layer.style.height = `${Math.max(ct + d, H) + 30 - y0}px`;
      circle.style.transform = `translate(${cl - x0}px, ${ct - y0}px) scale(${s.bs})`;
      circle.style.width = circle.style.height = `${d}px`;
      sheet.style.transform = `translate(${left - x0}px, ${top - y0}px)`;
      sheet.style.width = `${w}px`;
      sheet.style.height = `${h}px`;
      sheet.style.borderRadius = `${Math.max(0, Math.min(radius, w / 2, h / 2))}px`;
      const cx = cl + d / 2;
      const cy = ct + d / 2;
      const down = cy < H / 2 ? 1 : -1;
      disc.setAttribute("cx", String(cx));
      disc.setAttribute("cy", String(cy));
      disc.setAttribute("r", String(d / 2));
      joint.setAttribute("d", neck(cx, cy, d / 2, down === 1 ? 0 : H, down));
      dots.style.transform = `translate(${cl}px, ${ct}px)`;
      dots.style.width = dots.style.height = `${d}px`;
      panel.style.opacity = s.fade >= 1 ? "" : s.fade.toFixed(3);
    };

    const tick = (now: number) => {
      const dt = clamp(last ? (now - last) / 1000 : 1 / 60, 0, 0.05);
      // Not placed yet: the positioner still sits at the page's corner.
      const box = positioner.getBoundingClientRect();
      if (box.left === 0 && box.top === 0) {
        raf = requestAnimationFrame(tick);
        return;
      }
      last = now;
      clock += dt;
      s.fade = sample(show, clock);
      if (open) {
        s.bs = sample(fill, clock);
        substeps(dt, (h) => {
          stepSpring(s.ph, 1, 380, 24, h);
          if (clock > 0.06) stepSpring(s.pw, 1, 300, 24, h);
        });
      } else {
        substeps(dt, (h) => {
          if (clock > 0.04) stepSpring(s.pw, 0, 420, 42, h);
          if (clock > 0.1) stepSpring(s.ph, 0, 400, 40, h);
        });
        const back = s.ph.p < 0.01 && s.pw.p < 0.01 && clock > 0.1;
        if (back && !tail) tail = tween([s.bs, 0], clock, 0.12, easeIn);
        if (tail) s.bs = sample(tail, clock);
      }
      draw();
      const settled =
        open &&
        clock > 0.32 &&
        [s.ph, s.pw].every((v) => Math.abs(1 - v.p) < 0.004 && Math.abs(v.v) < 0.05);
      if (settled) {
        s.ph = spring(1);
        s.pw = spring(1);
        draw();
        set("rest");
      } else if (tail && clock >= tail.start + tail.duration) {
        hold?.finish();
      } else raf = requestAnimationFrame(tick);
    };

    set("moving");
    draw();
    raf = requestAnimationFrame(tick);
    // At rest, redraw the joint when the menu is flipped, shifted, or resized; observers cost
    // nothing while nothing changes.
    const redraw = () => {
      if (positioner.dataset.pour === "rest") draw();
    };
    const moves = new MutationObserver(redraw);
    moves.observe(positioner, { attributeFilter: ["style", "data-side", "data-align"] });
    const sizes = new ResizeObserver(redraw);
    sizes.observe(panel);
    return () => {
      moves.disconnect();
      sizes.disconnect();
      cancelAnimationFrame(raf);
      hold?.cancel();
    };
  }, [open, popup, trigger]);

  return (
    <span ref={root} data-slot="kanban-pour" className={kanbanSlots.pour} aria-hidden="true">
      <GooFilter id={id} />
      <span
        data-slot="kanban-pour-goo"
        className={kanbanSlots.pourGoo}
        style={{ filter: `url(#${id})` }}
      >
        <span data-slot="kanban-pour-drop" className={kanbanSlots.pourDrop} />
        <span data-slot="kanban-pour-drop" className={kanbanSlots.pourDrop} />
      </span>
      <svg data-slot="kanban-pour-bud" className={kanbanSlots.bud} aria-hidden="true">
        <circle />
        <path />
      </svg>
      <span data-slot="kanban-pour-dots" className={kanbanSlots.dots}>
        <More />
      </span>
    </span>
  );
}

/** Splits entries into runs that share a section. */
function runs(items: KanbanMenuItem[]): KanbanMenuItem[][] {
  const out: KanbanMenuItem[][] = [];
  for (const item of items) {
    const run = out.at(-1);
    if (run && run[0]?.section === item.section) run.push(item);
    else out.push([item]);
  }
  return out;
}

function Entry({ item }: { item: KanbanMenuItem }): ReactElement {
  return (
    <>
      <span data-slot="kanban-menu-icon" className={kanbanSlots.menuIcon}>
        {item.checked ? <Glyph d={ICONS.check} /> : item.icon}
      </span>
      {item.label}
    </>
  );
}

function Run({ items }: { items: KanbanMenuItem[] }): ReactElement {
  const choices = items.length > 1 && items.every((item) => item.checked !== undefined);
  if (choices) {
    return (
      <MenuRadioGroup value={items.find((item) => item.checked)?.id ?? null}>
        {items.map((item) => (
          <MenuRadioItem
            key={item.id}
            value={item.id}
            disabled={item.disabled}
            closeOnClick
            onClick={item.onSelect}
          >
            <Entry item={item} />
          </MenuRadioItem>
        ))}
      </MenuRadioGroup>
    );
  }
  return (
    <>
      {items.map((item) =>
        item.checked === undefined ? (
          <MenuItem key={item.id} disabled={item.disabled} onClick={item.onSelect}>
            <Entry item={item} />
          </MenuItem>
        ) : (
          <MenuCheckboxItem
            key={item.id}
            checked={item.checked}
            disabled={item.disabled}
            closeOnClick
            onCheckedChange={item.onSelect}
          >
            <Entry item={item} />
          </MenuCheckboxItem>
        ),
      )}
    </>
  );
}

/** A column's menu: our Menu, opened from the header's button, poured out of it. */
export function KanbanColumnMenu({
  label,
  items,
  open,
  onOpenChange,
  keepFocus,
}: {
  label: string;
  items: KanbanMenuItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Whether focus goes back to the button as the menu closes. */
  keepFocus: () => boolean;
}): ReactElement {
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  return (
    <MenuRoot open={open} onOpenChange={onOpenChange}>
      <MenuTrigger
        ref={trigger}
        render={
          <IconButton
            data-slot="kanban-menu-trigger"
            variant="ghost"
            size="sm"
            className={kanbanSlots.tool}
            aria-label={label}
            title={label}
            icon={<More />}
          />
        }
      />
      <MenuPortal>
        <MenuPositioner
          side="bottom"
          align="end"
          sideOffset={5}
          alignOffset={-4}
          className={cn(kanbanSlots.menuPositioner)}
        >
          <MenuPopup
            data-slot="kanban-menu"
            ref={popup}
            className={kanbanSlots.menu}
            finalFocus={keepFocus}
          >
            {runs(items).map((run, i) => {
              const section = run[0]?.section;
              const body = <Run items={run} />;
              return (
                <div
                  key={run[0]?.id}
                  data-slot="kanban-menu-run"
                  className={kanbanSlots.menuRun}
                  role="presentation"
                >
                  {i > 0 ? <MenuSeparator /> : null}
                  {section === undefined ? (
                    body
                  ) : (
                    <MenuGroup>
                      <MenuGroupLabel>{section}</MenuGroupLabel>
                      {body}
                    </MenuGroup>
                  )}
                </div>
              );
            })}
          </MenuPopup>
          {/* After the popup, whose element it needs as it starts; drawn under it. */}
          <Pour open={open} trigger={trigger} popup={popup} />
        </MenuPositioner>
      </MenuPortal>
    </MenuRoot>
  );
}
