// Generated from components/mention-input by scripts/build-tailwind.ts; do not edit.
// No "use client": stored text can be rendered by a Server Component.
import { mergeProps } from "@base-ui/react/merge-props";
import type { useRender } from "@base-ui/react/use-render";
import {
  type ComponentProps,
  cloneElement,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "../lib/cn";
import { mentionPieces, readDoc, type ShownMention } from "./mention-doc";
import { mentionInputSlots } from "./mention-input-variants";
import {
  DEFAULT_TRIGGERS,
  type Mention,
  type MentionMarkup,
  mentionMarkup,
} from "./mention-markup";

export interface MentionTextProps extends Omit<useRender.ComponentProps<"span">, "className"> {
  /** The stored string, with its mention markup. */
  value: string;
  /**
   * The triggers to read. Both by default, unlike the Root (`@` only, as it has items for one):
   * stored text shows the same wherever it was written. @default ["@", "#"]
   */
  triggers?: readonly string[] | undefined;
  markup?: MentionMarkup | undefined;
  /** Draws a mention, to link it for instance, in place of the chip. */
  renderMention?: ((mention: Mention, text: string) => ReactNode) | undefined;
  className?: string | undefined;
}

function bothRefs<T>(one: Ref<T> | undefined, other: Ref<T> | undefined): Ref<T> | undefined {
  if (!one || !other) return one ?? other;
  return (node: T | null) => {
    for (const ref of [one, other]) {
      if (typeof ref === "function") ref(node);
      else ref.current = node;
    }
  };
}

/** Stored text as it reads, read only: its mentions as chips, its line breaks kept. */
export function MentionText({
  value,
  triggers = DEFAULT_TRIGGERS,
  markup = mentionMarkup,
  renderMention,
  className,
  render,
  ref,
  ...props
}: MentionTextProps): ReactElement {
  const doc = readDoc(value, triggers, markup);
  const chip = (mention: ShownMention) => {
    const text = mention.trigger + mention.label;
    const { trigger, id, label, storedStart: start, storedEnd: end } = mention;
    return renderMention ? (
      <span key={start} data-slot="mention-input-mention-custom">
        {renderMention({ trigger, id, label, start, end }, text)}
      </span>
    ) : (
      <span
        key={start}
        data-slot="mention-input-mention"
        data-trigger={trigger}
        data-id={id}
        dir="auto"
        className={mentionInputSlots.mention}
      >
        {text}
      </span>
    );
  };
  const defaults = {
    "data-slot": "mention-input-text",
    className: cn(mentionInputSlots.text, className),
    children: mentionPieces(doc.text, doc.mentions, chip),
  };
  // No hook, so a Server Component can render it: `useRender` has one.
  const own = mergeProps<"span">(defaults, props);
  if (typeof render === "function") return render({ ...own, ref }, {});
  if (!render) return <span {...own} ref={ref} />;
  const theirs = render.props as ComponentProps<"span">;
  return cloneElement(render as ReactElement<ComponentProps<"span">>, {
    ...mergeProps<"span">(own, theirs),
    ref: bothRefs(ref, theirs.ref),
  });
}
