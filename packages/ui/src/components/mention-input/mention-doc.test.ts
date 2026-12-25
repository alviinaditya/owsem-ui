import { describe, expect, test } from "vitest";
import { editDoc, findEdit, findToken, readDoc, shownOffset, snapOffset } from "./mention-doc";
import { mentionMarkup, parseMentions } from "./mention-markup";

const read = (value: string) => readDoc(value, ["@", "#"], mentionMarkup);
const STORED = "Ask @[Rani Putri](u1) about #[Login bug](t7) today";
const SHOWN = "Ask @Rani Putri about #Login bug today";

/** The stored string after the shown text became `after` with the caret at `caret`. */
const typed = (value: string, after: string, caret: number) => {
  const doc = read(value);
  return editDoc(doc, findEdit(doc.text, after, caret)).value;
};

describe("Mention markup", () => {
  test("parseMentions gives ids, labels, and ranges in the stored string", () => {
    expect(parseMentions(STORED)).toEqual([
      { trigger: "@", id: "u1", label: "Rani Putri", start: 4, end: 21 },
      { trigger: "#", id: "t7", label: "Login bug", start: 28, end: 44 },
    ]);
  });

  test("a ] in a label and a ) in an id survive the round trip", () => {
    const mention = { trigger: "@", id: "a)b\\", label: "x] (y) [z\\" };
    const [found] = parseMentions(mentionMarkup.serialize(mention));
    expect(found).toMatchObject(mention);
  });

  test("only the triggers asked for are read, and a markdown link is left alone", () => {
    expect(parseMentions(STORED, { triggers: ["#"] })).toHaveLength(1);
    expect(parseMentions("see [docs](https://example.com) ![a](b)")).toEqual([]);
  });
});

describe("Mention document", () => {
  test("shows each mention as its trigger and label", () => {
    const doc = read(STORED);
    expect(doc.text).toBe(SHOWN);
    expect(doc.mentions.map((m) => doc.text.slice(m.start, m.end))).toEqual([
      "@Rani Putri",
      "#Login bug",
    ]);
    expect(shownOffset(doc, STORED.length)).toBe(SHOWN.length);
    expect(shownOffset(doc, 21)).toBe(15);
    expect(shownOffset(doc, 10)).toBe(15);
  });

  test("an edit beside a mention keeps it", () => {
    expect(typed(STORED, `${SHOWN}!`, SHOWN.length + 1)).toBe(`${STORED}!`);
    expect(typed(STORED, `Hi. ${SHOWN}`, 4)).toBe(`Hi. ${STORED}`);
    const after = SHOWN.replace("@Rani Putri", "@Rani Putri,");
    expect(typed(STORED, after, 16)).toBe(STORED.replace("(u1)", "(u1),"));
  });

  test("an edit into a mention takes the whole of it", () => {
    // Backspace at its end, as a phone keyboard sends it: one character less.
    const after = SHOWN.replace("@Rani Putri", "@Rani Putr");
    expect(typed(STORED, after, 14)).toBe("Ask  about #[Login bug](t7) today");
    // A selection that starts in one and ends in the next.
    expect(typed(STORED, "Ask @Rani bug today", 9)).toBe("Ask  today");
  });

  test("typed markup, as a paste, becomes a mention", () => {
    const doc = read("Hi ");
    const next = editDoc(doc, { from: 3, to: 3, insert: "@[Dimas](u2) ok" });
    expect(read(next.value).text).toBe("Hi @Dimas ok");
    expect(shownOffset(read(next.value), next.caret)).toBe(12);
  });

  test("a repeated character is deleted where the caret says", () => {
    expect(findEdit("aaaa", "aaa", 1)).toEqual({ from: 1, to: 2, insert: "" });
    expect(findEdit("abc", "abxc", 3)).toEqual({ from: 2, to: 2, insert: "x" });
  });

  test("a caret in a mention goes to an edge", () => {
    const { mentions } = read(STORED);
    expect(snapOffset(mentions, 6)).toBe(4);
    expect(snapOffset(mentions, 13)).toBe(15);
    expect(snapOffset(mentions, 5, true)).toBe(15);
    expect(snapOffset(mentions, 14, false)).toBe(4);
    expect(snapOffset(mentions, 4)).toBe(4);
  });

  test("finds the trigger the caret is typing after", () => {
    const token = (text: string) => findToken(read(text), read(text).text.length, ["@", "#"]);
    expect(token("@")).toEqual({ trigger: "@", start: 0, query: "" });
    expect(token("hi @rani p")).toEqual({ trigger: "@", start: 3, query: "rani p" });
    expect(token("(#bug")).toEqual({ trigger: "#", start: 1, query: "bug" });
    expect(token("mail@rani")).toBeNull();
    expect(token("@ rani")).toBeNull();
    expect(token("@rani  ")).toBeNull();
    expect(token("@rani\nok")).toBeNull();
    expect(token("@[Rani](u1) ok")).toBeNull();
  });
});
