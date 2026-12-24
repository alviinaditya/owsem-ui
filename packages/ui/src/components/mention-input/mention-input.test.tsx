import { createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Field } from "../field/index";
import { MentionInput, mentionMarkup, parseMentions } from "./index";
import { MentionText } from "./mention-text";

const FIREFOX = navigator.userAgent.includes("Firefox");

interface Person {
  id: string;
  name: string;
}
const PEOPLE: Person[] = [
  { id: "u1", name: "Rani Putri" },
  { id: "u2", name: "Dimas Ardi" },
  { id: "u3", name: "Raka Wijaya" },
  { id: "u4", name: "Éka Sari" },
];
const TASKS = [
  { id: "t1", name: "Login bug" },
  { id: "t2", name: "Checkout flow" },
];

async function mount(props: Partial<MentionInput.Root.Props<Person>> = {}) {
  const changes: string[] = [];
  const screen = await render(
    <MentionInput.Root
      items={PEOPLE}
      aria-label="Comment"
      {...props}
      onValueChange={(value) => {
        changes.push(value);
        props.onValueChange?.(value);
      }}
    />,
  );
  const area = screen.getByRole("combobox").element() as HTMLTextAreaElement;
  return { screen, area, changes, value: () => changes.at(-1) };
}

const options = () => [...document.querySelectorAll('[role="option"]')].map((el) => el.textContent);
const listbox = () => document.querySelector('[role="listbox"]');
const key = (keys: string) => userEvent.keyboard(keys);
const caret = (area: HTMLTextAreaElement) => [area.selectionStart, area.selectionEnd];
const slot = <T extends Element = HTMLElement>(name: string) =>
  document.querySelector(`[data-slot="${name}"]`) as unknown as T;

/** Counts the writes a script makes to the textarea's value: the browser's own typing is none. */
function watchValue(area: HTMLTextAreaElement) {
  const own = (Object.getOwnPropertyDescriptor(area, "value") ??
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")) as Required<
    Pick<PropertyDescriptor, "get" | "set">
  >;
  const writes: string[] = [];
  Object.defineProperty(area, "value", {
    configurable: true,
    get: () => own.get.call(area),
    set: (next: string) => {
      writes.push(next);
      own.set.call(area, next);
    },
  });
  return writes;
}

function clipboard(area: HTMLTextAreaElement, type: "paste" | "cut", data = new DataTransfer()) {
  area.dispatchEvent(
    new ClipboardEvent(type, { bubbles: true, cancelable: true, clipboardData: data }),
  );
  return data;
}

/** Waits for the popup's exit, so the next test starts with a clean page. */
const gone = () =>
  expect.poll(() => document.querySelector('[role="listbox"]'), { timeout: 10_000 }).toBeNull();

describe("Mention Input", () => {
  test("@ opens the list, the text filters it, and Enter writes a mention", async () => {
    const { area, value } = await mount();
    expect(area.getAttribute("aria-expanded")).toBe("false");
    area.focus();
    await key("Hi @ra");
    await expect.poll(options).toEqual(["Rani Putri", "Raka Wijaya"]);
    expect(area.getAttribute("aria-expanded")).toBe("true");
    expect(area.getAttribute("aria-controls")).toBe(listbox()?.id);
    const active = () => document.getElementById(area.getAttribute("aria-activedescendant") ?? "");
    expect(active()?.textContent).toBe("Rani Putri");
    await key("{ArrowDown}");
    await expect.poll(() => active()?.textContent).toBe("Raka Wijaya");
    await key("{ArrowDown}");
    await expect.poll(() => active()?.textContent).toBe("Rani Putri");
    await key("{ArrowUp}{Enter}");
    await expect.poll(value).toBe("Hi @[Raka Wijaya](u3) ");
    expect(area.value).toBe("Hi @Raka Wijaya ");
    expect(caret(area)).toEqual([16, 16]);
    expect(area.getAttribute("aria-expanded")).toBe("false");
    await gone();
  });

  test("Tab and a press pick too, and matching ignores accents", async () => {
    const { area, value, screen } = await mount();
    area.focus();
    await key("@eka");
    await expect.poll(options).toEqual(["Éka Sari"]);
    await key("{Tab}");
    await expect.poll(value).toBe("@[Éka Sari](u4) ");
    expect(document.activeElement).toBe(area);
    await gone();
    await key("@dim");
    await userEvent.click(screen.getByRole("option", { name: "Dimas Ardi" }));
    await expect.poll(value).toBe("@[Éka Sari](u4) @[Dimas Ardi](u2) ");
    expect(document.activeElement).toBe(area);
  });

  test("Escape shuts the list and keeps the text, and it stays shut for that word", async () => {
    const outer = vi.fn();
    const screen = await render(
      // biome-ignore lint/a11y/noStaticElementInteractions: stands for a dialog around it
      <div onKeyDown={(event) => event.key === "Escape" && outer()}>
        <MentionInput.Root items={PEOPLE} aria-label="Comment" />
      </div>,
    );
    const area = screen.getByRole("combobox").element() as HTMLTextAreaElement;
    area.focus();
    await key("@ra");
    await expect.poll(listbox).not.toBeNull();
    await key("{Escape}");
    await gone();
    expect(outer).not.toHaveBeenCalled();
    await key("n");
    expect(area.value).toBe("@ran");
    expect(area.getAttribute("aria-expanded")).toBe("false");
    await key(" @d");
    await expect.poll(options).toEqual(["Dimas Ardi"]);
  });

  test("no match shows the Empty row, and a space after it closes", async () => {
    const { area } = await mount({ labels: { empty: "Nobody" } });
    area.focus();
    await key("@zz");
    await expect
      .poll(() => document.querySelector('[data-slot="mention-input-empty"]'))
      .not.toBeNull();
    expect(document.querySelector('[data-slot="mention-input-empty"]')?.textContent).toBe("Nobody");
    expect(listbox()).toBeNull();
    expect(area.getAttribute("aria-expanded")).toBe("false");
    await key(" ok{Enter}");
    await expect.poll(() => document.querySelector('[data-slot="mention-input-empty"]')).toBeNull();
    expect(area.value).toBe("@zz ok\n");
  });

  test("Backspace and Delete take a mention whole, and undo brings it back", async () => {
    const { area, value } = await mount({ defaultValue: "a @[Rani Putri](u1) b" });
    expect(area.value).toBe("a @Rani Putri b");
    area.focus();
    area.setSelectionRange(13, 13);
    await key("{Backspace}");
    await expect.poll(() => area.value).toBe("a  b");
    expect(value()).toBe("a  b");
    await key("{ControlOrMeta>}z{/ControlOrMeta}");
    await expect.poll(() => area.value).toBe("a @Rani Putri b");
    expect(value()).toBe("a @[Rani Putri](u1) b");
    area.setSelectionRange(2, 2);
    await key("{Delete}");
    await expect.poll(value).toBe("a  b");
  });

  test("the caret steps over a mention, and a press inside goes to an edge", async () => {
    const { area } = await mount({ defaultValue: "a @[Rani Putri](u1) b" });
    area.focus();
    area.setSelectionRange(2, 2);
    await key("{ArrowRight}");
    await expect.poll(() => caret(area)).toEqual([13, 13]);
    await key("{ArrowLeft}");
    await expect.poll(() => caret(area)).toEqual([2, 2]);
    await key("{Shift>}{ArrowRight}{/Shift}");
    await expect.poll(() => caret(area)).toEqual([2, 13]);
    await key("{Shift>}{ArrowLeft}{/Shift}");
    await expect.poll(() => caret(area)).toEqual([2, 2]);
  });

  test("a paste of markup keeps the mentions", async () => {
    const { area, value } = await mount({ defaultValue: "" });
    area.focus();
    // What a paste types.
    document.execCommand("insertText", false, "cc @[Dimas Ardi](u2) please");
    await expect.poll(() => area.value).toBe("cc @Dimas Ardi please");
    expect(value()).toBe("cc @[Dimas Ardi](u2) please");
    expect(caret(area)).toEqual([21, 21]);
  });

  // Headless Firefox's clipboard keeps plain text only, so the real keys run in Chromium.
  test.skipIf(FIREFOX)("copy and cut carry the markup, and a paste reads it", async () => {
    const { area, value } = await mount({ defaultValue: "@[Rani Putri](u1) hi " });
    area.focus();
    area.setSelectionRange(0, 14);
    await key("{ControlOrMeta>}c{/ControlOrMeta}");
    area.setSelectionRange(area.value.length, area.value.length);
    await key("{ControlOrMeta>}v{/ControlOrMeta}");
    await expect.poll(value).toBe("@[Rani Putri](u1) hi @[Rani Putri](u1) hi");
    area.setSelectionRange(0, 11);
    await key("{ControlOrMeta>}x{/ControlOrMeta}");
    await expect.poll(value).toBe(" hi @[Rani Putri](u1) hi");
    area.setSelectionRange(0, 0);
    await key("{ControlOrMeta>}v{/ControlOrMeta}");
    await expect.poll(value).toBe("@[Rani Putri](u1) hi @[Rani Putri](u1) hi");
  });

  test("several triggers open their own lists", async () => {
    const { area, value } = await mount({
      items: undefined,
      triggers: [
        { char: "@", items: PEOPLE },
        { char: "#", items: TASKS },
      ],
    });
    area.focus();
    await key("#");
    await expect.poll(options).toEqual(["Login bug", "Checkout flow"]);
    await key("check{Enter}");
    await expect.poll(value).toBe("#[Checkout flow](t2) ");
    await key("@dim{Enter}");
    await expect.poll(value).toBe("#[Checkout flow](t2) @[Dimas Ardi](u2) ");
    const described = area.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(described)?.textContent).toBe("Type @ or # to mention");
  });

  test("filter={null} leaves the items to the app, which is told the query", async () => {
    const asked: string[] = [];
    function Async() {
      const [found, setFound] = useState<Person[]>([]);
      const [loading, setLoading] = useState(false);
      return (
        <>
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              setFound(PEOPLE.slice(1, 3));
              setLoading(false);
            }}
          >
            Answer
          </button>
          <MentionInput.Root
            aria-label="Comment"
            items={found}
            filter={null}
            loading={loading}
            onQueryChange={(query) => {
              asked.push(query);
              setLoading(true);
            }}
          />
        </>
      );
    }
    const screen = await render(<Async />);
    (screen.getByRole("combobox").element() as HTMLTextAreaElement).focus();
    await key("@x y");
    await expect
      .poll(() => document.querySelector('[data-slot="mention-input-empty"]')?.textContent)
      .toBe("Searching…");
    expect(asked).toEqual(["", "x", "x ", "x y"]);
    // The answer arrives while the text keeps focus.
    await userEvent.click(screen.getByRole("button", { name: "Answer" }));
    await key("{Backspace}");
    await expect.poll(options).toEqual(["Dimas Ardi", "Raka Wijaya"]);
  });

  test("Ctrl or Cmd with Enter and the Submit part send the stored string", async () => {
    const sent: string[] = [];
    function Box() {
      const [value, setValue] = useState("");
      return (
        <MentionInput.Root
          aria-label="Comment"
          items={PEOPLE}
          value={value}
          onValueChange={setValue}
          onSubmit={(text) => {
            sent.push(text);
            setValue("");
          }}
        >
          <MentionInput.Field>
            <MentionInput.Textarea />
            <MentionInput.Footer>
              <MentionInput.Trigger />
              <MentionInput.Submit />
            </MentionInput.Footer>
          </MentionInput.Field>
        </MentionInput.Root>
      );
    }
    const screen = await render(<Box />);
    const area = screen.getByRole("combobox").element() as HTMLTextAreaElement;
    const send = screen.getByRole("button", { name: "Send" });
    await expect.element(send).toBeDisabled();
    await userEvent.type(area, "one");
    await userEvent.click(screen.getByRole("button", { name: "Type @ to mention" }));
    expect(area.value).toBe("one @");
    await expect.poll(options).toHaveLength(4);
    await key("{Enter}");
    await expect.poll(() => area.value).toBe("one @Rani Putri ");
    await key("{Control>}{Enter}{/Control}");
    await expect.poll(() => sent).toEqual(["one @[Rani Putri](u1) "]);
    await expect.poll(() => area.value).toBe("");
    await userEvent.type(area, "two");
    await userEvent.click(send);
    expect(sent.at(-1)).toBe("two");
  });

  test("a form gets the stored string, and its reset puts the first value back", async () => {
    const screen = await render(
      <form>
        <MentionInput.Root
          aria-label="Comment"
          items={PEOPLE}
          name="comment"
          defaultValue="@[Rani Putri](u1)"
        />
        <button type="reset">Reset</button>
      </form>,
    );
    const form = screen.container.querySelector("form") as HTMLFormElement;
    const area = screen.getByRole("combobox").element() as HTMLTextAreaElement;
    expect([...new FormData(form)]).toEqual([["comment", "@[Rani Putri](u1)"]]);
    area.focus();
    area.setSelectionRange(area.value.length, area.value.length);
    await key(" x");
    expect(new FormData(form).get("comment")).toBe("@[Rani Putri](u1) x");
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    await expect.poll(() => area.value).toBe("@Rani Putri");
  });

  test("disabled and read only take no mention", async () => {
    const screen = await render(
      <>
        <MentionInput.Root aria-label="Off" items={PEOPLE} disabled name="off" />
        <MentionInput.Root aria-label="Read" items={PEOPLE} readOnly defaultValue="@">
          <MentionInput.Field>
            <MentionInput.Textarea />
            <MentionInput.Footer>
              <MentionInput.Trigger />
              <MentionInput.Submit />
            </MentionInput.Footer>
          </MentionInput.Field>
        </MentionInput.Root>
      </>,
    );
    const off = screen.getByRole("combobox", { name: "Off" }).element() as HTMLTextAreaElement;
    const read = screen.getByRole("combobox", { name: "Read" }).element() as HTMLTextAreaElement;
    expect(off.disabled).toBe(true);
    expect(read.readOnly).toBe(true);
    await expect.element(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    const field = off.closest<HTMLElement>('[data-slot="mention-input-field"]');
    expect(getComputedStyle(field as HTMLElement).opacity).toBe("0.5");
    expect(listbox()).toBeNull();
  });

  test("in a Field: the label names it, the description stays, and invalid tints it", async () => {
    const screen = await render(
      <Field.Root
        validationMode="onChange"
        validate={(value) => (String(value).length > 3 ? "Too long" : null)}
      >
        <Field.Label>Note</Field.Label>
        <MentionInput.Root items={PEOPLE} />
        <Field.Description>For the team.</Field.Description>
        <Field.Error />
      </Field.Root>,
    );
    const area = screen.getByRole("combobox", { name: "Note" }).element() as HTMLTextAreaElement;
    const described = () =>
      (area.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent)
        .join("|");
    expect(described()).toContain("Type @ to mention");
    expect(described()).toContain("For the team.");
    await userEvent.type(area, "Too long");
    await expect.poll(() => area.hasAttribute("data-invalid")).toBe(true);
    const field = area.closest<HTMLElement>('[data-slot="mention-input-field"]') as HTMLElement;
    expect(getComputedStyle(field).animationName).toBe("ow-mention-input-shake");
    expect(described()).toContain("Too long");
  });

  test("announces the count, and shows the chip behind the text", async () => {
    const { area, screen } = await mount({ defaultValue: "@[Rani Putri](u1) " });
    const chip = screen.container.querySelector('[data-slot="mention-input-mention"]');
    expect(chip?.textContent).toBe("@Rani Putri");
    expect(chip?.closest("[aria-hidden]")).not.toBeNull();
    area.focus();
    area.setSelectionRange(12, 12);
    await key("@ra");
    const status = screen.container.querySelector('[role="status"]');
    await expect.poll(() => status?.textContent).toBe("2 suggestions");
  });

  test("renderItem, getLabel, getId, a custom markup, and custom parts", async () => {
    const markup = {
      serialize: ({ trigger, id, label }: { trigger: string; id: string; label: string }) =>
        `<${trigger}${id}|${label}>`,
      parse: (text: string, triggers: readonly string[]) =>
        [...text.matchAll(/<(.)([^|]+)\|([^>]+)>/g)]
          .filter((m) => triggers.includes(m[1] as string))
          .map((m) => ({
            trigger: m[1] as string,
            id: m[2] as string,
            label: m[3] as string,
            start: m.index,
            end: m.index + m[0].length,
          })),
    };
    const changes: string[] = [];
    const screen = await render(
      <MentionInput.Root
        aria-label="Comment"
        items={["Ana", "Budi"]}
        getId={(name) => name.toLowerCase()}
        renderItem={(name) => <strong>{name}!</strong>}
        markup={markup}
        onValueChange={(value) => changes.push(value)}
      >
        <MentionInput.Field />
        <MentionInput.Popup className="mine">
          <MentionInput.List className="list">
            {(item: string) => <MentionInput.Item key={item} item={item} className="row" />}
          </MentionInput.List>
          <MentionInput.Empty>Gone</MentionInput.Empty>
        </MentionInput.Popup>
      </MentionInput.Root>,
    );
    (screen.getByRole("combobox").element() as HTMLTextAreaElement).focus();
    await key("@bu");
    await expect.poll(options).toEqual(["Budi!"]);
    expect(document.querySelectorAll('[data-slot="mention-input-popup"]')).toHaveLength(1);
    expect(document.querySelector('[role="option"]')?.classList.contains("row")).toBe(true);
    await key("{Enter}");
    await expect.poll(() => changes.at(-1)).toBe("<@budi|Budi> ");
  });

  test("ref, className, style, render, and data-slot on every part", async () => {
    const root = createRef<HTMLDivElement>();
    const field = createRef<HTMLDivElement>();
    const area = createRef<HTMLTextAreaElement>();
    const mirror = createRef<HTMLDivElement>();
    const footer = createRef<HTMLDivElement>();
    const screen = await render(
      <MentionInput.Root
        ref={root}
        aria-label="Comment"
        className="a"
        style={{ maxInlineSize: 300 }}
        render={<section />}
      >
        <MentionInput.Field ref={field} className="b">
          <MentionInput.Textarea ref={area} className="c">
            <MentionInput.Highlight ref={mirror} className="d" />
          </MentionInput.Textarea>
          <MentionInput.Footer ref={footer} className="e">
            <MentionInput.Trigger className="f" />
            <MentionInput.Submit className="g">Comment</MentionInput.Submit>
          </MentionInput.Footer>
        </MentionInput.Field>
      </MentionInput.Root>,
    );
    expect(root.current?.tagName).toBe("SECTION");
    expect(root.current?.dataset.slot).toBe("mention-input");
    expect(root.current?.style.maxInlineSize).toBe("300px");
    for (const [ref, slot, name] of [
      [root, "mention-input", "a"],
      [field, "mention-input-field", "b"],
      [area, "mention-input-textarea", "c"],
      [mirror, "mention-input-highlight", "d"],
      [footer, "mention-input-footer", "e"],
    ] as const) {
      expect(ref.current?.dataset.slot).toBe(slot);
      expect(ref.current?.classList.contains(name)).toBe(true);
    }
    expect(screen.container.querySelector(".f")?.getAttribute("data-slot")).toBe(
      "mention-input-trigger",
    );
    expect(screen.container.querySelector(".g")?.textContent).toBe("Comment");
  });

  test("MentionText renders stored text with the chips, and a renderer in their place", async () => {
    const screen = await render(
      <>
        <MentionInput.Text value={"Hi @[Rani Putri](u1)\nsee #[Login bug](t1)"} />
        <MentionInput.Text
          value="@[Rani Putri](u1)"
          renderMention={(mention, text) => <a href={`/people/${mention.id}`}>{text}</a>}
        />
      </>,
    );
    const [plain, linked] = [
      ...screen.container.querySelectorAll('[data-slot="mention-input-text"]'),
    ];
    expect(plain?.textContent).toBe("Hi @Rani Putri\nsee #Login bug");
    expect(plain?.querySelectorAll('[data-slot="mention-input-mention"]')).toHaveLength(2);
    expect(linked?.querySelector("a")?.getAttribute("href")).toBe("/people/u1");
    expect(parseMentions("@[Rani Putri](u1)", { markup: mentionMarkup })).toHaveLength(1);
  });

  test("renders on the server", () => {
    const html = renderToString(
      <MentionInput.Root items={PEOPLE} aria-label="Comment" defaultValue="@[Rani Putri](u1)" />,
    );
    expect(html).toContain("@Rani Putri</textarea>");
    expect(html).not.toContain('role="listbox"');
  });

  test("has no axe violations, closed and open, light and dark", async () => {
    onTestFinished(() => {
      delete document.documentElement.dataset.theme;
    });
    const { area } = await mount({ defaultValue: "@[Rani Putri](u1) ", placeholder: "Comment" });
    // axe cannot see through the clear textarea to the mirror: the chip's contrast is checked
    // on the read-only text, which draws it the same way.
    const read = await render(<MentionInput.Text value="Hi @[Rani Putri](u1)" />);
    for (const theme of ["light", "dark"]) {
      document.documentElement.dataset.theme = theme;
      expect((await axeReport(document.body)).violations).toEqual([]);
      expect(await axeReport(read.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
    area.focus();
    area.setSelectionRange(12, 12);
    await key("@ra");
    await expect.poll(listbox).not.toBeNull();
    await settle();
    for (const theme of ["light", "dark"]) {
      document.documentElement.dataset.theme = theme;
      // Base UI's focus guards are aria-hidden and focusable on purpose.
      const { violations } = await axeReport(document.body);
      expect(violations.filter((found) => found.id !== "aria-hidden-focus")).toEqual([]);
    }
  });

  // Playwright emulates the contrast preference in Chromium.
  test.skipIf(FIREFOX)("more contrast draws the edge", async () => {
    onTestFinished(() => commands.setContrast("no-preference"));
    const { area } = await mount();
    await commands.setContrast("more");
    const field = area.closest('[data-slot="mention-input-field"]') as HTMLElement;
    expect(getComputedStyle(field).boxShadow).toContain("inset");
  });

  test("runs no rAF and no animations when idle", async () => {
    await mount({ defaultValue: "@[Rani Putri](u1)" });
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("Ctrl or Cmd with Enter sends nothing from an empty or read only box", async () => {
    const sent = vi.fn();
    const screen = await render(
      <>
        <MentionInput.Root aria-label="Empty" onSubmit={sent} />
        <MentionInput.Root aria-label="Blank" defaultValue="  " onSubmit={sent} />
        <MentionInput.Root aria-label="Read" defaultValue="hi" readOnly onSubmit={sent} />
      </>,
    );
    for (const name of ["Empty", "Blank", "Read"]) {
      (screen.getByRole("combobox", { name }).element() as HTMLTextAreaElement).focus();
      await key("{Control>}{Enter}{/Control}");
      await key("{Meta>}{Enter}{/Meta}");
    }
    expect(sent).not.toHaveBeenCalled();
  });

  test("in a named Field, a form gets the stored string once, under the Field's name", async () => {
    const screen = await render(
      <form>
        <Field.Root name="note">
          <MentionInput.Root
            aria-label="Note"
            name="other"
            items={PEOPLE}
            defaultValue="@[Rani Putri](u1)"
          />
        </Field.Root>
      </form>,
    );
    const form = screen.container.querySelector("form") as HTMLFormElement;
    expect([...new FormData(form)]).toEqual([["note", "@[Rani Putri](u1)"]]);
    expect(screen.container.querySelector("textarea")?.hasAttribute("name")).toBe(false);
  });

  test("a disabled Field disables the buttons and submits nothing", async () => {
    function Box({ disabled }: { disabled: boolean }) {
      return (
        <form>
          <Field.Root name="note" disabled={disabled}>
            <MentionInput.Root aria-label="Note" defaultValue="hi">
              <MentionInput.Field>
                <MentionInput.Textarea />
                <MentionInput.Footer>
                  <MentionInput.Trigger />
                  <MentionInput.Submit />
                </MentionInput.Footer>
              </MentionInput.Field>
            </MentionInput.Root>
          </Field.Root>
        </form>
      );
    }
    const screen = await render(<Box disabled />);
    const form = screen.container.querySelector("form") as HTMLFormElement;
    const send = screen.getByRole("button", { name: "Send" });
    const trigger = screen.getByRole("button", { name: "Type @ to mention" });
    await expect.element(send).toBeDisabled();
    await expect.element(trigger).toBeDisabled();
    expect([...new FormData(form)]).toEqual([]);
    await screen.rerender(<Box disabled={false} />);
    await expect.element(send).toBeEnabled();
    await expect.element(trigger).toBeEnabled();
    expect([...new FormData(form)]).toEqual([["note", "hi"]]);
  });

  // Headless Firefox drops the clipboard data of a made-up event.
  test.skipIf(FIREFOX)("a paste is typed as shown, so undo and composing stay", async () => {
    for (const stored of [
      "cc @[Dimas Ardi](u2) please",
      "@[Dimas Ardi](u2)\nand\n@[Éka Sari](u4)",
    ]) {
      const { area, value, screen } = await mount();
      area.focus();
      await key("a ");
      const writes = watchValue(area);
      const data = new DataTransfer();
      data.setData("text/x-owsem-mention", stored);
      clipboard(area, "paste", data);
      await expect.poll(value).toBe(`a ${stored}`);
      expect(area.value).toBe(`a ${stored.replace(/@\[([^\]]+)\]\([^)]+\)/g, "@$1")}`);
      expect(writes).toEqual([]);
      if (!stored.includes("\n")) {
        document.execCommand("undo");
        await expect.poll(() => area.value).toBe("a ");
        expect(value()).toBe("a ");
      }
      await screen.unmount();
    }
  });

  test("a delete with no key, as on Android, takes a mention whole in one step", async () => {
    const { area, value } = await mount({ defaultValue: "a @[Rani Putri](u1) b" });
    area.focus();
    area.setSelectionRange(13, 13);
    const writes = watchValue(area);
    area.dispatchEvent(
      new InputEvent("beforeinput", {
        bubbles: true,
        cancelable: true,
        inputType: "deleteContentBackward",
      }),
    );
    document.execCommand("delete");
    await expect.poll(value).toBe("a  b");
    expect(area.value).toBe("a  b");
    expect(writes).toEqual([]);
    document.execCommand("undo");
    await expect.poll(value).toBe("a @[Rani Putri](u1) b");
  });

  test("a pick with the caret inside the query replaces the whole word", async () => {
    const { area, value } = await mount();
    area.focus();
    await key("@ra");
    await key("{ArrowLeft}");
    await expect.poll(() => options()[0]).toBe("Rani Putri");
    await key("{Enter}");
    await expect.poll(value).toBe("@[Rani Putri](u1) ");
  });

  test("undo puts the list back at the caret, past a mention", async () => {
    const { area } = await mount({ defaultValue: "@r and @[Rani Putri](u1)" });
    area.focus();
    area.setSelectionRange(2, 2);
    await key("a");
    await expect.poll(options).toEqual(["Rani Putri", "Raka Wijaya"]);
    await key("{ControlOrMeta>}z{/ControlOrMeta}");
    await expect.poll(() => area.value).toBe("@r and @Rani Putri");
    expect(caret(area)).toEqual([2, 2]);
    await expect.poll(() => options().length).toBe(4);
  });

  test.skipIf(FIREFOX)(
    "a cut from a read only box copies the markup and keeps the text",
    async () => {
      const { area } = await mount({ defaultValue: "@[Rani Putri](u1) hi", readOnly: true });
      area.focus();
      area.setSelectionRange(0, area.value.length);
      const data = clipboard(area, "cut");
      expect(data.getData("text/x-owsem-mention")).toBe("@[Rani Putri](u1) hi");
      expect(area.value).toBe("@Rani Putri hi");
    },
  );

  test("the list and its items keep their roles", async () => {
    await render(
      <MentionInput.Root items={PEOPLE} aria-label="Comment">
        <MentionInput.Field />
        <MentionInput.Popup>
          <MentionInput.List role="menu">
            {(item: Person) => <MentionInput.Item key={item.id} item={item} role="menuitem" />}
          </MentionInput.List>
        </MentionInput.Popup>
      </MentionInput.Root>,
    );
    (document.querySelector("textarea") as HTMLTextAreaElement).focus();
    await key("@");
    await expect.poll(() => options().length).toBe(4);
    expect(slot("mention-input-list").getAttribute("role")).toBe("listbox");
  });

  test("Textarea takes render, and its box takes className, style, and ref", async () => {
    const box = createRef<HTMLDivElement>();
    const area = createRef<HTMLTextAreaElement>();
    await render(
      <MentionInput.Root aria-label="Comment">
        <MentionInput.Textarea
          ref={area}
          render={<textarea data-mine="" />}
          areaProps={{ ref: box, className: "box", style: { maxInlineSize: 200 } }}
        />
      </MentionInput.Root>,
    );
    expect(area.current?.hasAttribute("data-mine")).toBe(true);
    expect(box.current?.dataset.slot).toBe("mention-input-area");
    expect(box.current?.classList.contains("box")).toBe(true);
    expect(box.current?.style.maxInlineSize).toBe("200px");
  });

  // A Server Component has no hooks; calling it outside a render throws if it uses one.
  test("MentionText uses no hook", () => {
    const plain = MentionText({ value: "@[Rani Putri](u1)", className: "mine" });
    expect(renderToString(plain)).toContain("mine");
    const given = MentionText({
      value: "@[Rani Putri](u1)",
      className: "mine",
      render: <p className="theirs" />,
    });
    expect(renderToString(given)).toMatch(
      /^<p [^>]*class="[^"]*mine[^"]*theirs|^<p [^>]*class="theirs [^"]*mine/,
    );
  });
});
