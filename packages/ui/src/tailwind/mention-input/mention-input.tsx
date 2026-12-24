// Generated from components/mention-input by scripts/build-tailwind.ts; do not edit.
"use client";

import { Input as BaseInput } from "@base-ui/react/input";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type Ref,
  useId,
  useLayoutEffect,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { useMergedRefs } from "../lib/merge-refs";
import { useShakeGate } from "../lib/shake";
import { Button } from "../button/button";
import { mentionPieces } from "./mention-doc";
import {
  DEFAULT_LABELS,
  MentionContext,
  type MentionContextValue,
  type MentionInputLabels,
  type MentionInputWords,
  useMentionContext,
} from "./mention-input-context";
import { MentionPopup } from "./mention-input-popup";
import {
  type MentionInputVariantProps,
  mentionInputSlots,
  mentionInputVariants,
} from "./mention-input-variants";
import { type MentionMarkup, mentionMarkup } from "./mention-markup";
import { type MentionTrigger, useMention } from "./use-mention";

export interface MentionInputRootProps<Item = unknown>
  extends Omit<
      useRender.ComponentProps<"div">,
      "className" | "defaultValue" | "onSubmit" | "children"
    >,
    Omit<MentionTrigger<Item>, "char">,
    MentionInputVariantProps {
  /** The stored string, mentions as markup: controlled. */
  value?: string | undefined;
  /** The stored string at first, uncontrolled. */
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  /** Ctrl or Cmd with Enter, and the Submit part, with the stored string. */
  onSubmit?: ((value: string) => void) | undefined;
  /** Several triggers, each with its own items. The top-level `items` is the `@` one. */
  triggers?: readonly MentionTrigger[] | undefined;
  /** How mentions are stored. @default `@[Label](id)` */
  markup?: MentionMarkup | undefined;
  placeholder?: string | undefined;
  /** The fewest lines the text takes. @default 2 */
  minRows?: number | undefined;
  /** The most lines it grows to before it scrolls. @default 8 */
  maxRows?: number | undefined;
  /** The stored string is submitted in a hidden input of this name. */
  name?: string | undefined;
  disabled?: boolean | undefined;
  readOnly?: boolean | undefined;
  required?: boolean | undefined;
  autoFocus?: boolean | undefined;
  labels?: MentionInputLabels | undefined;
  className?: string | undefined;
  /** The parts. @default <MentionInput.Field /> */
  children?: ReactNode;
}

/** The comment box: a textarea where `@` opens a list, and what is picked is a mention. */
export function MentionInputRoot<Item = unknown>({
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  triggers: given,
  items,
  getLabel,
  getId,
  renderItem,
  filter,
  onQueryChange,
  loading,
  markup = mentionMarkup,
  placeholder,
  minRows = 2,
  maxRows = 8,
  name,
  disabled = false,
  readOnly = false,
  required,
  autoFocus,
  labels,
  size = "md",
  "aria-label": label,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  className,
  style,
  render,
  ref,
  children = <MentionInputField />,
  ...props
}: MentionInputRootProps<Item>): ReactElement {
  const triggers: readonly MentionTrigger[] = given ?? [
    {
      char: "@",
      items,
      getLabel,
      getId,
      renderItem,
      filter,
      onQueryChange,
      loading,
    } as MentionTrigger,
  ];
  const [inputDisabled, setInputDisabled] = useState(false);
  const off = disabled || inputDisabled;
  const state = useMention({
    value,
    defaultValue,
    onValueChange,
    onSubmit,
    triggers,
    markup,
    disabled: off,
    readOnly,
  });
  const id = useId();
  const [ownPopup, setOwnPopup] = useState(false);
  const words = { ...DEFAULT_LABELS, ...labels } as MentionInputWords;
  const chars = triggers.map((one) => one.char);
  // Not memoized: every change to the text redraws every part.
  const context: MentionContextValue = Object.assign({}, state, {
    field: {
      placeholder,
      disabled: off,
      readOnly,
      required,
      autoFocus,
      "aria-label": label,
      "aria-labelledby": labelledBy,
      "aria-describedby": describedBy,
      "aria-invalid": invalid === true || invalid === "true" ? true : undefined,
    },
    labels: words,
    ownDisabled: disabled,
    name,
    setInputDisabled,
    size,
    chars,
    listId: `${id}list`,
    hintId: `${id}hint`,
    setOwnPopup,
  });
  const said = !state.open
    ? ""
    : state.matches.length > 0
      ? words.results(state.matches.length)
      : state.trigger?.loading
        ? words.loading
        : words.empty;
  const rows = { "--_min-rows": minRows, "--_max-rows": maxRows } as CSSProperties;
  const element = useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": "mention-input",
        className: cn(mentionInputVariants({ size }), className),
        style: { ...rows, ...style },
        children: (
          <>
            {children}
            <span id={context.hintId} data-slot="mention-input-hint" hidden>
              {words.hint(chars)}
            </span>
            <span
              role="status"
              data-slot="mention-input-status"
              className={mentionInputSlots.status}
            >
              {said}
            </span>
            {ownPopup ? null : <MentionPopup />}
          </>
        ),
      } as ComponentProps<"div">,
      { ...props, "data-size": size } as ComponentProps<"div">,
    ),
  });
  return <MentionContext.Provider value={context}>{element}</MentionContext.Provider>;
}

export interface MentionInputPartProps extends Omit<useRender.ComponentProps<"div">, "className"> {
  className?: string | undefined;
}

export type MentionInputFieldProps = MentionInputPartProps;

/** The bordered box around the text, and the Footer. */
export function MentionInputField({
  className,
  children = <MentionInputTextarea />,
  render,
  ref,
  ...props
}: MentionInputFieldProps): ReactElement {
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": "mention-input-field",
        className: cn(mentionInputSlots.field, className),
        children,
      } as ComponentProps<"div">,
      props,
    ),
  });
}

export type MentionInputHighlightProps = MentionInputPartProps;

/** The mirror behind the textarea: the same text, with its mentions drawn as chips. */
export function MentionInputHighlight({
  className,
  render,
  ref,
  ...props
}: MentionInputHighlightProps): ReactElement {
  const { doc, mirror } = useMentionContext("Highlight");
  const merged = useMergedRefs(mirror as Ref<HTMLDivElement>, ref);
  const pieces = mentionPieces(doc.text, doc.mentions, (mention) => (
    <span
      key={mention.start}
      data-slot="mention-input-mention"
      data-trigger={mention.trigger}
      data-id={mention.id}
      className={mentionInputSlots.mention}
    >
      {mention.trigger + mention.label}
    </span>
  ));
  return useRender({
    defaultTagName: "div",
    render,
    ref: merged,
    props: mergeProps<"div">(
      {
        "data-slot": "mention-input-highlight",
        "aria-hidden": true,
        className: cn(mentionInputSlots.highlight, className),
        // A last line break takes a line only with something after it.
        children: [...pieces, "\u200b"],
      } as ComponentProps<"div">,
      props,
    ),
  });
}

export interface MentionInputTextareaProps
  extends Omit<ComponentProps<"textarea">, "className" | "value" | "defaultValue" | "children"> {
  className?: string | undefined;
  /** The mirror behind the text. @default <MentionInput.Highlight /> */
  children?: ReactNode;
  /** Another element, or a function of the props, for the textarea. */
  render?: useRender.ComponentProps<"textarea">["render"];
  /** For the box around the textarea and its mirror. */
  areaProps?: ComponentProps<"div"> | undefined;
}

type TextareaProps = Omit<ComponentProps<"textarea">, "name"> & { name?: string | undefined };

/**
 * The textarea Base UI's Input draws. A Field gives it a `name`, which goes to a hidden input
 * with the stored string, and may disable it, which the other parts are told.
 */
function StoredTextarea({
  given: { ref, name: fieldName, ...props },
  render,
  name,
  value,
  report,
}: {
  given: TextareaProps;
  render: MentionInputTextareaProps["render"];
  name: string | undefined;
  value: string;
  report: (disabled: boolean) => void;
}): ReactElement {
  const disabled = !!props.disabled;
  useLayoutEffect(() => report(disabled), [disabled, report]);
  const element = useRender({ defaultTagName: "textarea", render, ref, props });
  const submitted = fieldName ?? name;
  return (
    <>
      {element}
      {submitted ? (
        <input type="hidden" name={submitted} value={value} disabled={disabled} form={props.form} />
      ) : null}
    </>
  );
}

const MARKUP_TYPE = "text/x-owsem-mention";

/** The text field, on its mirror. */
export function MentionInputTextarea({
  className,
  children = <MentionInputHighlight />,
  ref,
  onChange,
  onKeyDown,
  onSelect,
  onPointerDown,
  onBlur,
  onScroll,
  onCopy,
  onCut,
  onPaste,
  "aria-describedby": describedBy,
  render,
  areaProps,
  ...props
}: MentionInputTextareaProps): ReactElement {
  const context = useMentionContext("Textarea");
  const { doc, field, handlers, open, matches, active, listId, hintId, textarea } = context;
  const { ownDisabled, name, setInputDisabled, paste } = context;
  const gate = useShakeGate(ref);
  const merged = useMergedRefs(textarea as Ref<HTMLTextAreaElement>, gate);
  const listed = open && matches.length > 0;
  const described = [hintId, describedBy ?? field["aria-describedby"]].filter(Boolean).join(" ");

  // A copy carries the markup too, so a paste here keeps the mentions; elsewhere it reads as shown.
  const copy = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const { selectionStart, selectionEnd } = event.currentTarget;
    if (selectionStart === selectionEnd) return false;
    const inside = doc.mentions.filter((m) => m.start >= selectionStart && m.end <= selectionEnd);
    if (inside.length === 0) return false;
    let stored = "";
    let done = selectionStart;
    for (const mention of inside) {
      stored += doc.text.slice(done, mention.start);
      stored += doc.value.slice(mention.storedStart, mention.storedEnd);
      done = mention.end;
    }
    stored += doc.text.slice(done, selectionEnd);
    event.clipboardData.setData("text/plain", doc.text.slice(selectionStart, selectionEnd));
    event.clipboardData.setData(MARKUP_TYPE, stored);
    event.preventDefault();
    return true;
  };

  return (
    <div
      {...areaProps}
      data-slot="mention-input-area"
      className={cn(mentionInputSlots.area, areaProps?.className)}
    >
      {children}
      <BaseInput
        data-slot="mention-input-textarea"
        placeholder={field.placeholder}
        required={field.required}
        autoFocus={field.autoFocus}
        aria-label={field["aria-label"]}
        aria-labelledby={field["aria-labelledby"]}
        aria-invalid={field["aria-invalid"]}
        {...(props as BaseInput.Props)}
        render={(given) => (
          <StoredTextarea
            given={given as unknown as TextareaProps}
            render={render}
            name={name}
            value={doc.value}
            report={setInputDisabled}
          />
        )}
        ref={merged as Ref<HTMLInputElement>}
        className={cn(mentionInputSlots.textarea, className)}
        disabled={ownDisabled || props.disabled || undefined}
        readOnly={field.readOnly || props.readOnly || undefined}
        value={doc.text}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={listed}
        aria-controls={listed ? listId : undefined}
        aria-activedescendant={listed ? `${listId}-${active}` : undefined}
        aria-describedby={described}
        onChange={(event) => {
          onChange?.(event as never);
          handlers.onChange(event as never);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event as never);
          if (!event.defaultPrevented) handlers.onKeyDown(event as never);
        }}
        onSelect={(event) => {
          onSelect?.(event as never);
          handlers.onSelect(event as never);
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event as never);
          handlers.onPointerDown();
        }}
        onBlur={(event) => {
          onBlur?.(event as never);
          handlers.onBlur();
        }}
        onScroll={(event) => {
          onScroll?.(event as never);
          handlers.onScroll();
        }}
        onCopy={(event) => {
          onCopy?.(event as never);
          if (!event.defaultPrevented) copy(event as never);
        }}
        onCut={(event) => {
          onCut?.(event as never);
          if (event.defaultPrevented) return;
          const { readOnly, ownerDocument } = event.currentTarget;
          // The markup goes on the clipboard, then the browser's own delete keeps undo.
          if (copy(event as never) && !readOnly) ownerDocument.execCommand("delete");
        }}
        onPaste={(event) => {
          onPaste?.(event as never);
          const stored = event.clipboardData.getData(MARKUP_TYPE);
          if (event.defaultPrevented || !stored || field.readOnly) return;
          event.preventDefault();
          paste(stored);
        }}
      />
    </div>
  );
}

export type MentionInputFooterProps = MentionInputPartProps;

/** A row under the text for the app's buttons. */
export function MentionInputFooter({
  className,
  render,
  ref,
  ...props
}: MentionInputFooterProps): ReactElement {
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(
      {
        "data-slot": "mention-input-footer",
        className: cn(mentionInputSlots.footer, className),
      } as ComponentProps<"div">,
      props,
    ),
  });
}

export interface MentionInputButtonProps
  extends Omit<useRender.ComponentProps<"button">, "className"> {
  className?: string | undefined;
}

export interface MentionInputTriggerProps extends MentionInputButtonProps {
  /** The trigger it types. @default the first one */
  char?: string | undefined;
}

/** A button that types a trigger at the caret, which opens its list. */
export function MentionInputTrigger({
  char,
  className,
  render,
  ref,
  ...props
}: MentionInputTriggerProps): ReactElement {
  const { chars, labels, field, insertTrigger } = useMentionContext("Trigger");
  const typed = char ?? chars[0] ?? "@";
  return useRender({
    defaultTagName: "button",
    render,
    ref,
    props: mergeProps<"button">(
      {
        "data-slot": "mention-input-trigger",
        type: "button",
        "aria-label": labels.trigger(typed),
        disabled: field.disabled || field.readOnly,
        className: cn(mentionInputSlots.trigger, className),
        children: typed,
        onClick: () => insertTrigger(typed),
      } as ComponentProps<"button">,
      props,
    ),
  });
}

export type MentionInputSubmitProps = MentionInputButtonProps;

/** Sends the stored string to `onSubmit`; off while there is no text. */
export function MentionInputSubmit({
  className,
  render = <Button size="sm" />,
  ref,
  ...props
}: MentionInputSubmitProps): ReactElement {
  const { value, field, submit } = useMentionContext("Submit");
  return useRender({
    defaultTagName: "button",
    render,
    ref,
    props: mergeProps<"button">(
      {
        "data-slot": "mention-input-submit",
        type: "button",
        disabled: field.disabled || field.readOnly || value.trim() === "",
        className: cn(mentionInputSlots.submit, className),
        children: "Send",
        onClick: submit,
      } as ComponentProps<"button">,
      props,
    ),
  });
}

export declare namespace MentionInputRoot {
  type Props<Item = unknown> = MentionInputRootProps<Item>;
  type Labels = MentionInputLabels;
}
