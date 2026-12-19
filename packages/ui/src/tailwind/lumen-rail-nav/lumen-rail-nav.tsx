// Generated from components/lumen-rail-nav by scripts/build-tailwind.ts; do not edit.
"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  createContext,
  type KeyboardEvent,
  type ReactElement,
  useContext,
  useId,
  useRef,
} from "react";
import { cn } from "../lib/cn";
import { GlideHighlight, useGlide } from "../lib/glide/use-glide";
import { useMergedRefs } from "../lib/merge-refs";
import { useBeforePaint } from "../lib/use-before-paint";
import { createLumenRail, LINK } from "./lumen-rail";
import { lumenRailNavSlots } from "./lumen-rail-nav-variants";

// The id of the group's label, which names the group.
const LabelIdContext = createContext<string | undefined>(undefined);

const reachable = (link: HTMLElement) =>
  link.getClientRects().length > 0 && !link.matches(':disabled, [aria-disabled="true"]');

/** Arrow keys move along the links; Home and End go to the first and the last. */
function onArrowKey(tree: HTMLElement, event: KeyboardEvent<HTMLElement>): void {
  const link = (event.target as Element).closest<HTMLElement>(LINK);
  if (!link || !tree.contains(link)) return;
  const links = [...tree.querySelectorAll<HTMLElement>(LINK)].filter(reachable);
  const i = links.indexOf(link);
  let next: HTMLElement | undefined;
  switch (event.key) {
    case "ArrowDown":
      next = links[i + 1];
      break;
    case "ArrowUp":
      next = links[i - 1];
      break;
    case "Home":
      next = links[0];
      break;
    case "End":
      next = links.at(-1);
      break;
    default:
      return;
  }
  event.preventDefault();
  next?.focus();
}

export interface LumenRailNavRootProps extends Omit<ComponentProps<"nav">, "className"> {
  className?: string | undefined;
  /**
   * Motes that rise from the light while it rests on the current link. `false` keeps it still.
   * @default true
   */
  motes?: boolean | undefined;
}

/**
 * The navigation: a `<nav>` that holds the rail, the hover highlight (Glide), and the groups. A
 * point of light marks the current link; when another becomes current, it travels the rail to it.
 */
export function LumenRailNavRoot({
  className,
  children,
  motes = true,
  onKeyDown,
  ...props
}: LumenRailNavRootProps): ReactElement {
  const glide = useGlide<HTMLDivElement>({ items: LINK, maxDistance: 40 });
  const tree = useRef<HTMLDivElement | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const sparks = useRef<HTMLCanvasElement>(null);
  const flare = useRef<HTMLSpanElement>(null);
  const slab = useRef<HTMLSpanElement>(null);
  const merged = useMergedRefs(tree, glide.ref);

  useBeforePaint(() => {
    if (!tree.current || !svg.current || !sparks.current || !flare.current || !slab.current) return;
    const rail = createLumenRail(
      tree.current,
      svg.current,
      sparks.current,
      flare.current,
      slab.current,
    );
    return () => rail.destroy();
  }, []);

  return (
    <nav
      data-slot="lumen-rail-nav"
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented && tree.current) onArrowKey(tree.current, event);
      }}
      {...props}
      className={cn(lumenRailNavSlots.root, className)}
    >
      <div
        data-slot="lumen-rail-nav-tree"
        data-motes={motes ? "" : undefined}
        ref={merged}
        className={lumenRailNavSlots.tree}
      >
        <GlideHighlight glide={glide} />
        <div
          data-slot="lumen-rail-nav-layer"
          aria-hidden="true"
          className={lumenRailNavSlots.layer}
        >
          <span ref={slab} data-slot="lumen-rail-nav-slab" className={lumenRailNavSlots.slab} />
          <svg
            ref={svg}
            data-slot="lumen-rail-nav-rail"
            className={lumenRailNavSlots.rail}
            focusable="false"
          />
          <canvas
            ref={sparks}
            data-slot="lumen-rail-nav-sparks"
            className={lumenRailNavSlots.sparks}
          />
          <span ref={flare} data-slot="lumen-rail-nav-flare" className={lumenRailNavSlots.flare} />
        </div>
        {children}
      </div>
    </nav>
  );
}

export interface LumenRailNavGroupProps extends Omit<ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** A group of links under a `GroupLabel`, which names it. */
export function LumenRailNavGroup({
  className,
  children,
  ...props
}: LumenRailNavGroupProps): ReactElement {
  const labelId = useId();
  return (
    <LabelIdContext.Provider value={labelId}>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset brings a legend and a box */}
      <div
        role="group"
        aria-labelledby={labelId}
        data-slot="lumen-rail-nav-group"
        {...props}
        className={cn(lumenRailNavSlots.group, className)}
      >
        {children}
      </div>
    </LabelIdContext.Provider>
  );
}

export interface LumenRailNavGroupLabelProps extends Omit<ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

/** A group's label, a stop on the outer rail. */
export function LumenRailNavGroupLabel({
  className,
  ...props
}: LumenRailNavGroupLabelProps): ReactElement {
  const id = useContext(LabelIdContext);
  return (
    <div
      id={id}
      {...props}
      // Found by this, so it stays.
      data-slot="lumen-rail-nav-group-label"
      className={cn(lumenRailNavSlots.groupLabel, className)}
    />
  );
}

export interface LumenRailNavListProps extends Omit<ComponentProps<"ul">, "className"> {
  className?: string | undefined;
}

/** The links of a group. */
export function LumenRailNavList({ className, ...props }: LumenRailNavListProps): ReactElement {
  return (
    <ul
      data-slot="lumen-rail-nav-list"
      {...props}
      className={cn(lumenRailNavSlots.list, className)}
    />
  );
}

export interface LumenRailNavNodeProps extends Omit<ComponentProps<"li">, "className"> {
  className?: string | undefined;
}

/** A list item: one `Link`. */
export function LumenRailNavNode({ className, ...props }: LumenRailNavNodeProps): ReactElement {
  return (
    <li
      data-slot="lumen-rail-nav-node"
      {...props}
      className={cn(lumenRailNavSlots.node, className)}
    />
  );
}

export interface LumenRailNavLinkProps extends Omit<useRender.ComponentProps<"a">, "className"> {
  className?: string | undefined;
  /** The page shown (`true` or `"page"`) or the step being read (`"step"`): the light rests here. */
  current?: boolean | "page" | "step" | undefined;
  disabled?: boolean | undefined;
}

/** A row that navigates, a stop on the inner rail. `render` swaps the `<a>` for a router's link. */
export function LumenRailNavLink({
  current,
  disabled,
  className,
  render,
  onClick,
  ref,
  ...props
}: LumenRailNavLinkProps): ReactElement {
  // A disabled row neither navigates nor runs the app's own click handler.
  const click: typeof onClick = disabled ? (event) => event.preventDefault() : onClick;
  const defaults = {
    "data-current": current ? "" : undefined,
    "aria-current": current === true ? "page" : current || undefined,
    "aria-disabled": disabled || undefined,
    onClick: click,
  } as const;
  const forced = {
    // Found by this, so it stays.
    "data-slot": "lumen-rail-nav-link",
    className: cn(lumenRailNavSlots.link, className),
  };
  return useRender({
    defaultTagName: "a",
    render,
    ref,
    props: mergeProps<"a">(defaults, props, forced),
  });
}

export interface LumenRailNavIconProps extends Omit<ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/** A link's icon (decorative), the font size plus 2px. */
export function LumenRailNavIcon({ className, ...props }: LumenRailNavIconProps): ReactElement {
  return (
    <span
      data-slot="lumen-rail-nav-icon"
      aria-hidden="true"
      {...props}
      className={cn(lumenRailNavSlots.icon, className)}
    />
  );
}
