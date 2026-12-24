// Generated from components/mention-input by scripts/build-tailwind.ts; do not edit.
import { type Context, createContext, useContext } from "react";
import type { MentionInputSize } from "./mention-input-variants";
import type { MentionState } from "./use-mention";

/** The words it shows and announces, for translation. */
export interface MentionInputLabels {
  /** Describes the textarea. @default (chars) => `Type ${chars.join(" or ")} to mention` */
  hint?: ((chars: readonly string[]) => string) | undefined;
  /** The list's name. @default "Suggestions" */
  suggestions?: string | undefined;
  /** Shown when nothing matches. @default "No matches" */
  empty?: string | undefined;
  /** Shown while a trigger is `loading`. @default "Searching…" */
  loading?: string | undefined;
  /** Announced when the list changes. @default (n) => `${n} suggestions` */
  results?: ((count: number) => string) | undefined;
  /** The Trigger button's name. @default (char) => `Type ${char} to mention` */
  trigger?: ((char: string) => string) | undefined;
}

/** Every word, once the defaults are in. */
export type MentionInputWords = {
  [Key in keyof MentionInputLabels]-?: NonNullable<MentionInputLabels[Key]>;
};

export const DEFAULT_LABELS: MentionInputWords = {
  hint: (chars) => `Type ${chars.join(" or ")} to mention`,
  suggestions: "Suggestions",
  empty: "No matches",
  loading: "Searching…",
  results: (count) => (count === 1 ? "1 suggestion" : `${count} suggestions`),
  trigger: (char) => `Type ${char} to mention`,
};

export interface MentionContextValue extends MentionState {
  /** The Root's props for the textarea, given on to it. */
  field: {
    placeholder: string | undefined;
    /** By the Root or a Field around it. */
    disabled: boolean;
    readOnly: boolean;
    required: boolean | undefined;
    autoFocus: boolean | undefined;
    "aria-label": string | undefined;
    "aria-labelledby": string | undefined;
    "aria-describedby": string | undefined;
    "aria-invalid": boolean | undefined;
  };
  labels: MentionInputWords;
  /** The Root's own `disabled` and `name`, without a Field's. */
  ownDisabled: boolean;
  name: string | undefined;
  /** The textarea says whether it is disabled, as a Field may make it. */
  setInputDisabled: (disabled: boolean) => void;
  size: MentionInputSize;
  chars: readonly string[];
  listId: string;
  hintId: string;
  /** A Popup of the app's is here, so the Root draws none. */
  setOwnPopup: (own: boolean) => void;
}

export const MentionContext: Context<MentionContextValue | null> =
  createContext<MentionContextValue | null>(null);

export function useMentionContext(part: string): MentionContextValue {
  const context = useContext(MentionContext);
  if (!context) throw new Error(`MentionInput.${part} goes inside MentionInput.Root.`);
  return context;
}
