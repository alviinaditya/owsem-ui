// Generated from components/date-picker by scripts/build-tailwind.ts; do not edit.
"use client";

// What Date Picker and Date Range Picker share: a select-like trigger that is the Field's control,
// a clear button, and a popover. Each root puts its value here.

import { Field as BaseField } from "@base-ui/react/field";
import { mergeProps } from "@base-ui/react/merge-props";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
  type Ref,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { Glyph } from "../lib/glyph";
import { useMergedRefs } from "../lib/merge-refs";
import { useShakeGate } from "../lib/shake";
import { X_GLYPH } from "../lib/x-glyph";
import { IconButton, type IconButtonProps } from "../button/button";
import {
  PopoverPopup,
  type PopoverPopupProps,
  PopoverPortal,
  PopoverPositioner,
  PopoverRoot,
  type PopoverRootProps,
} from "../popover/popover";
import { type DateField, DateFieldContext, useDateField } from "./date-field-context";
import { datePickerSlots, datePickerTriggerVariants } from "./date-picker-variants";

export interface DateFieldRootProps
  extends Omit<useRender.ComponentProps<"div">, "className" | "defaultValue" | "children"> {
  className?: string | undefined;
  children?: ReactNode;
}

interface FrameProps {
  field: Omit<DateField, "trigger">;
  popover: Pick<PopoverRootProps, "open" | "onOpenChange" | "actionsRef">;
  clearable: boolean;
  root: DateFieldRootProps;
}

/** The popover and the box around the trigger and the clear button. */
export function DateFieldFrame({
  field,
  popover,
  clearable,
  root: { className, render, ref, children, ...props },
}: FrameProps): ReactElement {
  const trigger = useRef<HTMLButtonElement | null>(null);
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": field.slot,
        className: cn(datePickerSlots.root, className),
        "data-size": field.size,
        "data-clearable": clearable ? "" : undefined,
        children: children ?? (
          <>
            <DateFieldTrigger />
            {clearable ? <DateFieldClear /> : null}
            <DateFieldPopup />
          </>
        ),
      } as useRender.ElementProps<"div">,
      props,
    ),
  });
  const context = useMemo(() => ({ ...field, trigger }), [field]);
  return (
    <DateFieldContext value={context}>
      <PopoverRoot {...popover}>{element}</PopoverRoot>
    </DateFieldContext>
  );
}

// Lucide icons (ISC): calendar.
const CALENDAR = (
  <Glyph>
    <path d="M8 2v4" />
    <path d="M16 2v4" />
    <rect width="18" height="18" x="3" y="4" rx="2" />
    <path d="M3 10h18" />
  </Glyph>
);

export interface DatePickerValueProps extends Omit<useRender.ComponentProps<"span">, "className"> {
  className?: string | undefined;
}

/** The chosen date as the locale writes it, or the muted placeholder. */
export function DateFieldValue({
  className,
  render,
  ref,
  ...props
}: DatePickerValueProps): ReactElement {
  const { slot, text, placeholder } = useDateField();
  return useRender({
    defaultTagName: "span",
    render,
    ref,
    props: mergeProps<"span">(
      {
        "data-slot": `${slot}-value`,
        "data-placeholder": text === null ? "" : undefined,
        className: cn(datePickerSlots.value, className),
        children: text ?? placeholder,
        // The server's Intl data can space a range differently from the browser's.
        suppressHydrationWarning: true,
      } as useRender.ElementProps<"span">,
      props,
    ),
  });
}

export interface DatePickerTriggerProps extends Omit<BasePopover.Trigger.Props, "className"> {
  className?: string | undefined;
}

/**
 * The field: a calendar icon and the Value, which children replace. It is the Field's control, so
 * a Field names it, describes it, and marks it invalid.
 */
export function DateFieldTrigger({
  id,
  className,
  children,
  ref,
  ...props
}: DatePickerTriggerProps): ReactElement {
  const field = useDateField();
  const gate = useShakeGate<HTMLButtonElement>(ref as Ref<HTMLButtonElement>);
  const merged = useMergedRefs<HTMLButtonElement>(field.trigger, gate);
  return (
    <BaseField.Control
      id={id}
      name={field.name}
      value={field.serialized}
      disabled={field.disabled}
      render={(control, state) => {
        // The hidden input is what the Field validates and a form submits; the rest is the button's.
        const {
          ref: inputRef,
          name,
          value,
          disabled: _disabled,
          onChange: _onChange,
          onKeyDown: _onKeyDown,
          ...shared
        } = control as ComponentPropsWithRef<"input">;
        return (
          <>
            <BasePopover.Trigger
              data-slot={`${field.slot}-trigger`}
              {...mergeProps<"button">(
                shared as ComponentProps<"button">,
                props as ComponentProps<"button">,
              )}
              // A select-only combobox: its name is the label, and its content the value.
              role="combobox"
              value={value}
              ref={merged}
              disabled={state.disabled}
              aria-readonly={field.readOnly || undefined}
              aria-required={field.required || undefined}
              data-readonly={field.readOnly ? "" : undefined}
              data-size={field.size}
              className={cn(datePickerTriggerVariants({ size: field.size }), className)}
            >
              {children ?? (
                <>
                  <span
                    data-slot={`${field.slot}-icon`}
                    aria-hidden="true"
                    className={datePickerSlots.icon}
                  >
                    {CALENDAR}
                  </span>
                  <DateFieldValue />
                </>
              )}
            </BasePopover.Trigger>
            <input
              ref={inputRef}
              type="text"
              tabIndex={-1}
              aria-hidden="true"
              data-slot={`${field.slot}-input`}
              className={datePickerSlots.input}
              name={field.submitted ? name : undefined}
              value={field.serialized}
              required={field.required}
              disabled={state.disabled}
              onChange={() => {}}
              // A form that finds it invalid focuses it: the trigger takes that.
              onFocus={() => field.trigger.current?.focus()}
            />
            {name
              ? field.extra.map(([suffix, part]) => (
                  <input
                    key={suffix}
                    type="hidden"
                    name={`${name}${suffix}`}
                    value={part}
                    disabled={state.disabled}
                  />
                ))
              : null}
          </>
        );
      }}
    />
  );
}

export interface DatePickerClearProps extends Omit<IconButtonProps, "icon" | "aria-label"> {
  "aria-label"?: string | undefined;
  icon?: ReactNode;
}

/** A button over the field's end that empties it, shown while there is a value. */
export function DateFieldClear({
  className,
  onClick,
  icon,
  "aria-label": label,
  ...props
}: DatePickerClearProps): ReactElement | null {
  const field = useDateField();
  if (!field.filled || field.disabled || field.readOnly) return null;
  return (
    <IconButton
      data-slot={`${field.slot}-clear`}
      size="sm"
      {...props}
      icon={icon ?? X_GLYPH}
      aria-label={label ?? field.clearLabel}
      className={cn(datePickerSlots.clear, className)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        field.clear(event.nativeEvent);
        field.trigger.current?.focus();
      }}
    />
  );
}

export interface DatePickerPopupProps
  extends PopoverPopupProps,
    Pick<BasePopover.Positioner.Props, "side" | "align" | "sideOffset" | "alignOffset"> {}

/** The popover, with its own Portal and Positioner. Without children it holds the calendar. */
export function DateFieldPopup({
  side,
  align = "start",
  sideOffset = 6,
  alignOffset,
  className,
  children,
  ref,
  ...props
}: DatePickerPopupProps): ReactElement {
  const field = useDateField();
  const [popup, setPopup] = useState<HTMLDivElement | null>(null);
  const merged = useMergedRefs<HTMLDivElement>(setPopup, ref);
  return (
    <PopoverPortal>
      <PopoverPositioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={8}
      >
        <PopoverPopup
          data-slot={`${field.slot}-popup`}
          aria-label={field.dialogLabel}
          // The keyboard lands on the day the calendar would give Tab.
          initialFocus={() =>
            popup?.querySelector<HTMLElement>('[data-slot="calendar-day"][tabindex="0"]') ?? true
          }
          {...props}
          ref={merged}
          className={cn(datePickerSlots.popup, className)}
        >
          {children ?? field.content ?? field.calendar}
        </PopoverPopup>
      </PopoverPositioner>
    </PopoverPortal>
  );
}

/** The calendar with the picker's value, for a Popup with content of its own around it. */
export function DateFieldCalendar(): ReactElement {
  return <>{useDateField().calendar}</>;
}
