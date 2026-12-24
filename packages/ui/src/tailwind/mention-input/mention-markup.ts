// Generated from components/mention-input by scripts/build-tailwind.ts; do not edit.
/** A mention in a stored string, at `start` to `end`. */
export interface Mention {
  /** The character that opened it, such as `@`. */
  trigger: string;
  id: string;
  /** The text shown after the trigger. */
  label: string;
  start: number;
  end: number;
}

/** How mentions are written into the stored string, and read back. */
export interface MentionMarkup {
  serialize: (mention: Pick<Mention, "trigger" | "id" | "label">) => string;
  /** Every mention in `text`, in order and not overlapping; only those of the given triggers. */
  parse: (text: string, triggers: readonly string[]) => Mention[];
}

/** The triggers read when none are named. */
export const DEFAULT_TRIGGERS: readonly string[] = ["@", "#"];

const escapeLabel = (label: string) => label.replace(/[\\\]]/g, "\\$&");
const escapeId = (id: string) => id.replace(/[\\)]/g, "\\$&");
const unescapeText = (text: string) => text.replace(/\\(.)/g, "$1");
const PATTERN = /\[((?:\\.|[^\\\]\n])*)\]\(((?:\\.|[^\\)\n])*)\)/y;

/** `@[Label](id)`, with `\` before a `]` in a label or a `)` in an id. */
export const mentionMarkup: MentionMarkup = {
  serialize: ({ trigger, id, label }) => `${trigger}[${escapeLabel(label)}](${escapeId(id)})`,
  parse(text, triggers) {
    const found: Mention[] = [];
    for (let at = 0; at < text.length; at++) {
      const trigger = triggers.find((one) => text.startsWith(one, at));
      if (!trigger) continue;
      PATTERN.lastIndex = at + trigger.length;
      const match = PATTERN.exec(text);
      if (!match) continue;
      const [, label = "", id = ""] = match;
      const end = PATTERN.lastIndex;
      found.push({ trigger, id: unescapeText(id), label: unescapeText(label), start: at, end });
      at = end - 1;
    }
    return found;
  },
};

/** The mentions in a stored string: their triggers, ids, labels, and ranges. */
export function parseMentions(
  text: string,
  {
    triggers = DEFAULT_TRIGGERS,
    markup = mentionMarkup,
  }: { triggers?: readonly string[] | undefined; markup?: MentionMarkup | undefined } = {},
): Mention[] {
  return markup.parse(text, triggers);
}
