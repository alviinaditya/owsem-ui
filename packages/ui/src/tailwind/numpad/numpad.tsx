// Generated from components/numpad by scripts/build-tailwind.ts; do not edit.
"use client";

import { useRender } from "@base-ui/react/use-render";
import {
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  useCallback,
  useContext,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { useShakeGate } from "../lib/shake";
import { Button, type ButtonProps } from "../button/button";
import { NumpadContext, NumpadKeysContext, useNumpadContext } from "./numpad-context";
import { decimalSymbol, formatValue } from "./numpad-format";
import { hold, type NumpadKeyboardEvent, neighbour, strokeOf } from "./numpad-keyboard";
import { applyAction, digitCount, type NumpadAction } from "./numpad-value";
import { type NumpadVariantProps, numpadSlots, numpadVariants } from "./numpad-variants";

/** What changed the value, as Base UI's change events describe it. */
export interface NumpadChangeEventDetails {
  reason: NumpadAction["type"];
  /** The click or key event behind the change. */
  event: Event;
  /** The on-screen key that was pressed, or its twin of the physical key. */
  trigger: HTMLElement | undefined;
  /** Keeps the value as it was. */
  cancel: () => void;
  readonly isCanceled: boolean;
}

export interface NumpadActions {
  /**
   * Types a physical key as the keypad does when focus is inside it, for an app that listens on
   * the whole page. Keys typed in a text field, and keys already handled, are left alone.
   */
  keyDown: (event: NumpadKeyboardEvent) => void;
}

/** The names it draws and reads, for translation. */
export interface NumpadLabels {
  /** @default "Clear" */
  clear?: string | undefined;
  /** Backspace's name. @default "Delete" */
  backspace?: string | undefined;
  /** @default "Decimal separator" */
  decimal?: string | undefined;
  /**
   * What a masked value is read as.
   * @default (count, max) => max === undefined ? `${count} digits` : `${count} of ${max} digits`
   */
  count?: ((count: number, maxLength: number | undefined) => string) | undefined;
}

export interface NumpadRootProps
  extends Omit<useRender.ComponentProps<"div">, "className" | "defaultValue" | "onChange">,
    NumpadVariantProps {
  className?: string | undefined;
  /** The digits, with "." as the decimal point in any locale: read it with `Number(value)`. */
  value?: string | undefined;
  /** The digits at first, uncontrolled. @default "" */
  defaultValue?: string | undefined;
  onValueChange?: ((value: string, eventDetails: NumpadChangeEventDetails) => void) | undefined;
  /** When the digits reach `maxLength`, as OTP Field's. */
  onValueComplete?: ((value: string, eventDetails: NumpadChangeEventDetails) => void) | undefined;
  /** The most digits; the decimal point does not count. */
  maxLength?: number | undefined;
  /** Zeros are digits like any other, for PINs and codes. @default false */
  allowLeadingZeros?: boolean | undefined;
  /** The digits after the decimal point, when there is a Decimal key. @default 2 */
  maxFractionDigits?: number | undefined;
  /** For the decimal key and the Display. @default "en-US" */
  locale?: string | undefined;
  disabled?: boolean | undefined;
  /** The keys can be focused but change nothing. */
  readOnly?: boolean | undefined;
  /** The Display turns critical and shakes once. */
  invalid?: boolean | undefined;
  /** Submits the value with a form, through a hidden input. */
  name?: string | undefined;
  actionsRef?: Ref<NumpadActions> | undefined;
  labels?: NumpadLabels | undefined;
}

/**
 * A keypad for amounts, quantities, and PINs. Without children it draws the twelve default keys;
 * with children, lay out Display and Keys. While focus is inside, a physical keyboard types too.
 * Name it with `aria-label` or `aria-labelledby`.
 */
export function NumpadRoot({
  size = "md",
  value: controlled,
  defaultValue = "",
  onValueChange,
  onValueComplete,
  maxLength,
  allowLeadingZeros = false,
  maxFractionDigits = 2,
  locale = "en-US",
  disabled = false,
  readOnly = false,
  invalid = false,
  name,
  actionsRef,
  labels,
  className,
  children,
  render,
  ref,
  onKeyDown,
  ...props
}: NumpadRootProps): ReactElement {
  const [own, setOwn] = useState(defaultValue);
  const value = controlled ?? own;
  const rootRef = useRef<HTMLElement | null>(null);
  const shakeRef = useShakeGate<HTMLElement>(ref);

  const press = useCallback(
    (action: NumpadAction, event: Event, trigger: HTMLElement | undefined) => {
      if (disabled || readOnly) return;
      const next = applyAction(value, action, { maxLength, allowLeadingZeros, maxFractionDigits });
      if (next === value) return;
      let canceled = false;
      const details: NumpadChangeEventDetails = {
        reason: action.type,
        event,
        trigger,
        cancel: () => {
          canceled = true;
        },
        get isCanceled() {
          return canceled;
        },
      };
      onValueChange?.(next, details);
      if (canceled) return;
      if (controlled === undefined) setOwn(next);
      if (
        maxLength !== undefined &&
        digitCount(next) === maxLength &&
        digitCount(value) < maxLength
      ) {
        onValueComplete?.(next, details);
      }
    },
    [
      value,
      controlled,
      disabled,
      readOnly,
      maxLength,
      allowLeadingZeros,
      maxFractionDigits,
      onValueChange,
      onValueComplete,
    ],
  );
  const context = useMemo(
    () => ({
      value,
      size,
      locale,
      maxLength,
      allowLeadingZeros,
      disabled,
      readOnly,
      labels,
      press,
    }),
    [value, size, locale, maxLength, allowLeadingZeros, disabled, readOnly, labels, press],
  );

  const keyDown = (event: NumpadKeyboardEvent) => {
    if (disabled || readOnly) return;
    const stroke = strokeOf(event);
    if (!stroke) return;
    const key = rootRef.current?.querySelector<HTMLElement>(`[data-key="${stroke.key}"]`);
    // The separator types only where there is a key for it.
    if (stroke.action.type === "decimal" && !key) return;
    // With nothing to clear, Escape goes on to close a dialog around the keypad.
    if (event.key === "Escape" && value === "") return;
    event.preventDefault();
    event.stopPropagation();
    if (key) hold(key);
    const native = (event as { nativeEvent?: Event }).nativeEvent ?? (event as unknown as Event);
    press(stroke.action, native, key ?? undefined);
  };

  useImperativeHandle(actionsRef, () => ({ keyDown }));

  const element = useRender({
    defaultTagName: "div",
    render,
    ref: [rootRef, shakeRef],
    props: {
      role: "group",
      "data-slot": "numpad",
      ...props,
      "data-size": size,
      "data-disabled": disabled ? "" : undefined,
      "data-readonly": readOnly ? "" : undefined,
      "data-invalid": invalid ? "" : undefined,
      className: cn(numpadVariants({ size }), className),
      onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);
        keyDown(event);
      },
      children: (
        <>
          {children ?? <NumpadKeys />}
          {name === undefined ? null : (
            <input type="hidden" name={name} value={value} disabled={disabled} />
          )}
        </>
      ),
    },
  });

  return <NumpadContext.Provider value={context}>{element}</NumpadContext.Provider>;
}

export interface NumpadDisplayProps
  extends Omit<useRender.ComponentProps<"output">, "className" | "children"> {
  className?: string | undefined;
  /** How an amount is written, as `Intl.NumberFormat` takes it. */
  format?: Intl.NumberFormatOptions | undefined;
  /** A dot for each digit, and an empty one for each still to come when there is `maxLength`. */
  mask?: boolean | undefined;
  /** Shown while empty. @default 0 in the format; nothing with `allowLeadingZeros` */
  placeholder?: ReactNode;
}

const countLabel = (count: number, max: number | undefined): string =>
  max === undefined ? `${count} digits` : `${count} of ${max} digits`;

/**
 * The value, formatted for the locale: an `<output>`, so a screen reader is told each change,
 * politely. Masked, it shows dots and is read as a count.
 */
export function NumpadDisplay({
  format,
  mask = false,
  placeholder,
  className,
  render,
  ref,
  ...props
}: NumpadDisplayProps): ReactElement {
  const { value, locale, maxLength, allowLeadingZeros, disabled, labels } = useNumpadContext();
  const empty = value === "";
  // A code is shown as typed, zeros and all; an amount as the locale writes it.
  const write = (digits: string) =>
    allowLeadingZeros && !format
      ? digits.replace(".", decimalSymbol(locale))
      : formatValue(digits, locale, format);
  const count = digitCount(value);
  const slots = Math.max(maxLength ?? count, count);

  return useRender({
    defaultTagName: "output",
    render,
    ref,
    props: {
      "data-slot": "numpad-display",
      ...props,
      "data-mask": mask ? "" : undefined,
      "data-empty": empty ? "" : undefined,
      "data-disabled": disabled ? "" : undefined,
      className: cn(numpadSlots.display, className),
      children: mask ? (
        <>
          <span data-slot="numpad-dots" className={numpadSlots.dots} aria-hidden="true">
            {Array.from({ length: slots }, (_, index) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: the slots are a count
                key={index}
                data-slot="numpad-dot"
                data-filled={index < count ? "" : undefined}
                className={numpadSlots.dot}
              />
            ))}
          </span>
          <span data-slot="numpad-label" className={numpadSlots.label}>
            {(labels?.count ?? countLabel)(count, maxLength)}
          </span>
        </>
      ) : (
        // A number reads from the left in a right-to-left page too.
        <bdi data-slot="numpad-value" className={numpadSlots.value}>
          {empty ? (placeholder ?? (allowLeadingZeros ? null : write("0"))) : write(value)}
        </bdi>
      ),
    },
  });
}

export interface NumpadKeysProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

/**
 * The grid of keys, three columns: one tab stop, with the arrow keys, Home, and End moving through
 * it. Without children it draws 1 to 9, Clear, 0, and Backspace. It reads left to right in any
 * page, as keypads do.
 */
export function NumpadKeys({
  className,
  children,
  render,
  ref,
  onKeyDown,
  ...props
}: NumpadKeysProps): ReactElement {
  const keysRef = useRef<HTMLElement | null>(null);
  const [stop, setStop] = useState<string | null>(null);
  const enabled = useCallback(
    () => [...(keysRef.current?.querySelectorAll<HTMLElement>("[data-key]:not(:disabled)") ?? [])],
    [],
  );
  // The first key is the tab stop until another takes focus; so is it again if that one goes.
  useLayoutEffect(() => {
    const keys = enabled();
    if (!keys.some((key) => key.id === stop)) setStop(keys[0]?.id ?? null);
  });

  const roving = useMemo(() => ({ stop, setStop }), [stop]);

  const element = useRender({
    defaultTagName: "div",
    render,
    ref: ref === undefined ? keysRef : [keysRef, ref],
    props: {
      "data-slot": "numpad-keys",
      ...props,
      className: cn(numpadSlots.keys, className),
      onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
        if (!/^(Arrow(Left|Right|Up|Down)|Home|End)$/.test(event.key)) return;
        const keys = enabled();
        const from = keys.find((key) => key === event.target);
        if (!from) return;
        event.preventDefault();
        neighbour(keys, from, event.key)?.focus();
      },
      children: children ?? (
        <>
          {DIGITS.map((digit) => (
            <NumpadKey key={digit} value={digit} />
          ))}
          <NumpadClear />
          <NumpadKey value="0" />
          <NumpadBackspace />
        </>
      ),
    },
  });

  return <NumpadKeysContext.Provider value={roving}>{element}</NumpadKeysContext.Provider>;
}

export interface NumpadControlProps extends Omit<ButtonProps, "value"> {}

export interface NumpadKeyProps extends NumpadControlProps {
  /** The digits it types: "7", or "000". */
  value: string;
}

interface KeyBaseProps extends NumpadControlProps {
  action: NumpadAction;
  dataKey: string;
}

/** A key: a Button that presses its action, and one stop of the grid's roving focus. */
function KeyBase({
  action,
  dataKey,
  variant = "secondary",
  size,
  id: ownId,
  disabled: ownDisabled,
  className,
  onClick,
  onFocus,
  ...props
}: KeyBaseProps): ReactElement {
  const generated = useId();
  const id = ownId ?? generated;
  const context = useNumpadContext();
  const roving = useContext(NumpadKeysContext);
  const { disabled, readOnly, press } = context;
  return (
    <Button
      tabIndex={roving === null || roving.stop === null || roving.stop === id ? 0 : -1}
      {...props}
      id={id}
      variant={variant}
      size={size ?? context.size}
      disabled={ownDisabled || disabled}
      aria-disabled={readOnly || undefined}
      data-readonly={readOnly ? "" : undefined}
      data-key={dataKey}
      className={cn(numpadSlots.key, className)}
      onClick={(event: Parameters<NonNullable<ButtonProps["onClick"]>>[0]) => {
        onClick?.(event);
        if (!event.defaultPrevented) press(action, event.nativeEvent, event.currentTarget);
      }}
      onFocus={(event: Parameters<NonNullable<ButtonProps["onFocus"]>>[0]) => {
        onFocus?.(event);
        roving?.setStop(id);
      }}
    />
  );
}

/** A key that types its `value`, which it shows unless given children. */
export function NumpadKey({ value, children, ...props }: NumpadKeyProps): ReactElement {
  return (
    <KeyBase
      data-slot="numpad-key"
      {...props}
      action={{ type: "digit", digits: value }}
      dataKey={value}
    >
      {children ?? value}
    </KeyBase>
  );
}

/** The decimal separator of the locale. A keypad without it types no fraction. */
export function NumpadDecimal({ children, ...props }: NumpadControlProps): ReactElement {
  const { locale, labels } = useNumpadContext();
  return (
    <KeyBase
      data-slot="numpad-decimal"
      aria-label={labels?.decimal ?? "Decimal separator"}
      {...props}
      action={{ type: "decimal" }}
      dataKey="decimal"
    >
      {children ?? decimalSymbol(locale)}
    </KeyBase>
  );
}

/** Empties the value. */
export function NumpadClear({ children, className, ...props }: NumpadControlProps): ReactElement {
  const { labels } = useNumpadContext();
  return (
    <KeyBase
      data-slot="numpad-clear"
      aria-label={labels?.clear ?? "Clear"}
      variant="ghost"
      {...props}
      action={{ type: "clear" }}
      dataKey="clear"
      className={cn(numpadSlots.quietKey, className)}
    >
      {children ?? "C"}
    </KeyBase>
  );
}

/** The backspace glyph: a tag pointing left, with a cross. */
const BACKSPACE_GLYPH = (
  <svg
    viewBox="0 0 24 24"
    width="1.25em"
    height="1.25em"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M8.5 5h11A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-11L3 12Z" />
    <path d="m11.5 9.5 5 5m0-5-5 5" />
  </svg>
);

/** Deletes the last digit. */
export function NumpadBackspace({
  children,
  className,
  ...props
}: NumpadControlProps): ReactElement {
  const { labels } = useNumpadContext();
  return (
    <KeyBase
      data-slot="numpad-backspace"
      aria-label={labels?.backspace ?? "Delete"}
      variant="ghost"
      {...props}
      action={{ type: "delete" }}
      dataKey="backspace"
      className={cn(numpadSlots.quietKey, className)}
    >
      {children ?? BACKSPACE_GLYPH}
    </KeyBase>
  );
}

export declare namespace NumpadRoot {
  type Props = NumpadRootProps;
  type ChangeEventDetails = NumpadChangeEventDetails;
  type Actions = NumpadActions;
}

export declare namespace NumpadDisplay {
  type Props = NumpadDisplayProps;
}

export declare namespace NumpadKeys {
  type Props = NumpadKeysProps;
}

export declare namespace NumpadKey {
  type Props = NumpadKeyProps;
}

export declare namespace NumpadDecimal {
  type Props = NumpadControlProps;
}

export declare namespace NumpadClear {
  type Props = NumpadControlProps;
}

export declare namespace NumpadBackspace {
  type Props = NumpadControlProps;
}
