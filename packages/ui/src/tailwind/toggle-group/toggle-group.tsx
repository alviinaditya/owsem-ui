// Generated from components/toggle-group by scripts/build-tailwind.ts; do not edit.
"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { Children, type ReactElement, useRef } from "react";
import { cn } from "../lib/cn";
import { GlideHighlight, useGlide } from "../lib/glide/use-glide";
import { useMergedRefs } from "../lib/merge-refs";
import { bringIn, useOverflowTrack } from "../lib/overflow-track";
import { ScrollButtons } from "../lib/scroll-buttons";
import { useBeforePaint } from "../lib/use-before-paint";
import { createThumb } from "./thumb";
import {
  type ToggleGroupVariantProps,
  toggleGroupSlots,
  toggleGroupVariants,
} from "./toggle-group-variants";

// Base UI's Toggle always sets aria-pressed, also when another element renders it.
const ITEM = "[aria-pressed]";

export interface ToggleGroupRootProps<Value extends string = string>
  extends Omit<BaseToggleGroup.Props<Value>, "className">,
    ToggleGroupVariantProps {
  className?: string | undefined;
  /**
   * Every item as wide as the widest, or an equal share of the group's width when something
   * stretches it.
   */
  equal?: boolean | undefined;
  /** Chevron buttons at the end with more items beyond it, when they do not fit. @default true */
  scrollButtons?: boolean | undefined;
}

/**
 * The group: a flat well holding the items, the thumb that slides under the pressed one (single
 * selection), and the hover highlight (Glide). When the items do not fit, they scroll inside it,
 * with the edges fading where more hide and a chevron button there.
 */
export function ToggleGroupRoot<Value extends string = string>({
  size = "md",
  variant = "soft",
  equal,
  scrollButtons = true,
  className,
  onClick,
  onFocus,
  children,
  ...props
}: ToggleGroupRootProps<Value>): ReactElement {
  const orientation = props.orientation ?? "horizontal";
  const vertical = orientation === "vertical";
  const glide = useGlide<HTMLDivElement>({
    items: ITEM,
    skip: "[data-pressed]",
    axis: vertical ? "y" : "x",
  });
  const track = useRef<HTMLDivElement | null>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const merged = useMergedRefs(track, glide.ref);

  useBeforePaint(() => {
    if (!track.current || !thumb.current) return;
    const instance = createThumb(track.current, thumb.current, ITEM);
    return () => instance.destroy();
  }, []);
  useOverflowTrack(track, vertical, ITEM, "data-pressed");

  return (
    <BaseToggleGroup
      data-slot="toggle-group"
      {...props}
      className={cn(toggleGroupVariants({ size, variant }), className)}
      data-size={size}
      data-variant={variant}
      data-equal={equal ? "" : undefined}
      onClick={(event) => {
        bringIn(event.target, ITEM);
        onClick?.(event);
      }}
      onFocus={(event) => {
        // The browser leaves an item half in view where it is. Only for the keyboard: a press
        // that moved the items would miss its click.
        if (event.target.matches(":focus-visible")) bringIn(event.target, ITEM);
        onFocus?.(event);
      }}
    >
      <div
        data-slot="toggle-group-track"
        data-orientation={orientation}
        // The thumb reads it off its container.
        data-multiple={props.multiple ? "" : undefined}
        ref={merged}
        className={toggleGroupSlots.track}
      >
        <GlideHighlight glide={glide} />
        <span
          ref={thumb}
          data-slot="toggle-group-thumb"
          className={toggleGroupSlots.thumb}
          aria-hidden="true"
        />
        {children}
      </div>
      {scrollButtons ? (
        <ScrollButtons
          track={track}
          vertical={vertical}
          item={ITEM}
          slot="toggle-group-scroll-button"
          className={toggleGroupSlots.scrollButton}
        />
      ) : null}
    </BaseToggleGroup>
  );
}

export interface ToggleGroupItemProps extends Omit<Toggle.Props, "className"> {
  className?: string | undefined;
}

/**
 * One choice: Base UI's Toggle. Its text is wrapped in a span, so an item with only an icon is
 * square.
 */
export function ToggleGroupItem({
  className,
  children,
  ...props
}: ToggleGroupItemProps): ReactElement {
  return (
    <Toggle
      data-slot="toggle-group-item"
      {...props}
      className={cn(toggleGroupSlots.item, className)}
    >
      {Children.map(children, (child) =>
        typeof child === "string" || typeof child === "number" ? (
          <span data-slot="toggle-group-label" className={toggleGroupSlots.label}>
            {child}
          </span>
        ) : (
          child
        ),
      )}
    </Toggle>
  );
}

export declare namespace ToggleGroupRoot {
  type Props<Value extends string = string> = ToggleGroupRootProps<Value>;
  type State = BaseToggleGroup.State;
  type ChangeEventDetails = BaseToggleGroup.ChangeEventDetails;
}

export declare namespace ToggleGroupItem {
  type Props = ToggleGroupItemProps;
  type State = Toggle.State;
  type ChangeEventDetails = Toggle.ChangeEventDetails;
}
