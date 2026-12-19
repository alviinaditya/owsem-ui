import { createRef, type ReactNode, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Field } from "../field/index";
import { TagInput, type TagInputProps } from "./index";

const root = document.documentElement;
const TINT = "color-mix(in oklab, var(--ow-fg) 6%, transparent)";
const CRITICAL = "color-mix(in oklab, var(--ow-critical) 14%, transparent)";
const SELECTED = "color-mix(in oklab, var(--ow-accent) 14%, var(--ow-raised-bg))";

function resolve(value: string, property = "color", scope: Element = document.body) {
  const probe = document.createElement("span");
  probe.style.setProperty(property, value);
  scope.append(probe);
  const computed = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return computed;
}

async function mount(ui: ReactNode) {
  const screen = await render(ui);
  const field = screen.container.querySelector<HTMLElement>(".ow-tag-input");
  const input = screen.container.querySelector<HTMLInputElement>(".ow-tag-input__input");
  if (!field || !input) throw new Error("not mounted");
  /** The tags on show. */
  const tags = () =>
    [...field.querySelectorAll(".ow-tag-input__chip")].map(
      (chip) => chip.querySelector(".ow-tag-input__chip-label")?.textContent,
    );
  const chips = () => [...field.querySelectorAll<HTMLElement>(".ow-tag-input__chip")];
  const status = () => field.querySelector('[role="status"]')?.textContent ?? "";
  return { screen, field, input, tags, chips, status };
}

const tagField = (props: Partial<TagInputProps> = {}) => <TagInput aria-label="Tags" {...props} />;

function paste(input: HTMLInputElement, text: string) {
  const data = new DataTransfer();
  data.setData("text/plain", text);
  input.dispatchEvent(
    new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }),
  );
}

/** Finishes every running transition, so entering chips land. */
const land = async () => {
  await expect.poll(() => document.querySelector("[data-starting-style]")).toBeNull();
  for (const animation of document.getAnimations()) animation.finish();
};

/** The input's start edge when the next event of the type has been handled, before any frame. */
function edgeAfter(type: string, input: HTMLInputElement): { x: number | null } {
  const seen: { x: number | null } = { x: null };
  // On the document, so it runs after React's handler on the root has committed.
  document.addEventListener(
    type,
    () => {
      seen.x = input.getBoundingClientRect().left;
    },
    { once: true },
  );
  return seen;
}

describe("Tag Input", () => {
  test("is a field of chips and a text input, with a remove button per chip", async () => {
    const { field, input, tags, screen } = await mount(
      tagField({ defaultValue: ["design", "ux"] }),
    );
    expect(field.tagName).toBe("DIV");
    expect(field.className).toBe("ow-tag-input ow-tag-input--md");
    expect(field.dataset.size).toBe("md");
    expect(tags()).toEqual(["design", "ux"]);
    expect(input.getAttribute("aria-label")).toBe("Tags");
    const remove = screen.getByRole("button", { name: "Remove design" }).element();
    expect(remove.getAttribute("tabindex")).toBe("-1");
    expect(remove.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  test("every part has its data-slot", async () => {
    const { field } = await mount(tagField({ defaultValue: ["a"], name: "tags" }));
    expect(
      [...field.querySelectorAll("[data-slot]")].map((el) => el.getAttribute("data-slot")),
    ).toEqual([
      "tag-input-chip",
      "tag-input-chip-cell",
      "tag-input-chip-label",
      "tag-input-chip-remove",
      "tag-input-entry",
      "tag-input-entry-cell",
      "tag-input-input",
      "tag-input-status",
    ]);
    expect(field.dataset.slot).toBe("tag-input");
  });

  test("is a grid of one column: a row per chip, its cell holding the remove button, then the input's row", async () => {
    const { screen, field, input, chips } = await mount(
      <TagInput
        aria-label="Topics"
        defaultValue={["design", "research"]}
        labels={{ list: "Topik" }}
      />,
    );
    const grid = screen.getByRole("grid", { name: "Topik" }).element();
    expect(grid).toBe(field);
    const rows = [...field.children].filter((el) => el.getAttribute("role") === "row");
    expect(rows).toHaveLength(3);
    // Each chip is a row named by its tag, and takes focus; its one cell holds the remove button.
    for (const [i, chip] of chips().entries()) {
      expect(chip).toBe(rows[i]);
      expect(chip.getAttribute("aria-label")).toBe(["design", "research"][i]);
      expect(chip.tabIndex).toBe(-1);
      const cells = chip.querySelectorAll(':scope > [role="gridcell"]');
      expect(cells).toHaveLength(1);
      expect(cells[0]?.querySelector("button")?.getAttribute("aria-label")).toBe(
        `Remove ${["design", "research"][i]}`,
      );
    }
    // The last row's cell holds the input, so the grid has rows and nothing else.
    expect(rows[2]?.querySelector(':scope > [role="gridcell"] > input')).toBe(input);
    expect([...field.children].every((el) => el.getAttribute("role") === "row")).toBe(true);
    // The default name is English.
    const plain = await render(<TagInput aria-label="Plain" />);
    expect(plain.getByRole("grid", { name: "Tags" }).element()).toBeTruthy();
  });

  test("a read-only or disabled field says so on the grid", async () => {
    const screen = await render(
      <>
        <TagInput aria-label="A" readOnly defaultValue={["a"]} />
        <TagInput aria-label="B" disabled defaultValue={["b"]} />
      </>,
    );
    const [a, b] = [...screen.container.querySelectorAll('[role="grid"]')];
    expect(a?.getAttribute("aria-readonly")).toBe("true");
    expect(b?.getAttribute("aria-disabled")).toBe("true");
  });

  test("is as tall as an Input of the size on one line, and its chips leave 24px targets", async () => {
    const { screen } = await mount(
      <div style={{ inlineSize: 320 }}>
        {(["sm", "md", "lg"] as const).map((size) => (
          <TagInput key={size} size={size} aria-label={size} defaultValue={["one"]} />
        ))}
      </div>,
    );
    const fields = [...screen.container.querySelectorAll<HTMLElement>(".ow-tag-input")];
    expect(fields.map((el) => el.getBoundingClientRect().height)).toEqual([32, 40, 48]);
    const removes = [...screen.container.querySelectorAll(".ow-tag-input__chip-remove")];
    expect(removes.map((el) => el.getBoundingClientRect().height)).toEqual([24, 24, 32]);
    expect(removes.map((el) => el.getBoundingClientRect().width)).toEqual([24, 24, 32]);
  });

  test("Enter and a comma commit the text as a tag, announced politely", async () => {
    const onValueChange = vi.fn();
    const { input, tags, status } = await mount(tagField({ onValueChange }));
    await userEvent.type(input, "react{Enter}");
    expect(tags()).toEqual(["react"]);
    expect(input.value).toBe("");
    expect(onValueChange).toHaveBeenLastCalledWith(["react"], { reason: "add", tags: ["react"] });
    expect(status()).toBe("react added");
    await userEvent.type(input, " vue  js ,");
    expect(tags()).toEqual(["react", "vue js"]);
    expect(input.value).toBe("");
  });

  test("Enter in an empty input is left to the form; a delimiter never types", async () => {
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    const { input } = await mount(
      <form onSubmit={(e) => onSubmit(e.nativeEvent as SubmitEvent)}>
        <TagInput aria-label="Tags" />
        <button type="submit">Save</button>
      </form>,
    );
    await userEvent.type(input, "a{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.type(input, "{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    await userEvent.type(input, ",");
    expect(input.value).toBe("");
  });

  test("custom delimiters: a space commits too", async () => {
    const { input, tags } = await mount(tagField({ delimiters: [",", " "] }));
    await userEvent.type(input, "one two ");
    expect(tags()).toEqual(["one", "two"]);
  });

  test('a paste of "a, b c" splits at the delimiters and line breaks', async () => {
    const { input, tags } = await mount(tagField());
    await userEvent.click(input);
    paste(input, "a, b c\nd");
    await expect.poll(tags).toEqual(["a", "b c", "d"]);
    const spaced = await mount(tagField({ delimiters: [",", " "] }));
    await userEvent.click(spaced.input);
    paste(spaced.input, "a, b c");
    await expect.poll(spaced.tags).toEqual(["a", "b", "c"]);
  });

  test("a paste without a delimiter is plain text", async () => {
    const { input, tags } = await mount(tagField());
    await userEvent.click(input);
    paste(input, "plain");
    expect(tags()).toEqual([]);
  });

  test("Backspace in an empty input selects the last chip, and again removes it", async () => {
    const onValueChange = vi.fn();
    const { input, tags, chips, status } = await mount(
      tagField({ defaultValue: ["a", "b", "c"], onValueChange }),
    );
    await userEvent.click(input);
    await userEvent.keyboard("{Backspace}");
    expect(document.activeElement).toBe(chips()[2]);
    expect(tags()).toEqual(["a", "b", "c"]);
    await userEvent.keyboard("{Backspace}");
    await expect.poll(tags).toEqual(["a", "b"]);
    expect(onValueChange).toHaveBeenLastCalledWith(["a", "b"], { reason: "remove", tags: ["c"] });
    expect(status()).toBe("c removed");
    // The one before is selected next, so each press after removes one.
    expect(document.activeElement).toBe(chips()[1]);
    await userEvent.keyboard("{Backspace}");
    await expect.poll(tags).toEqual(["a"]);
  });

  test("a selected chip takes the accent tint, and the field keeps its ring", async () => {
    const { input, chips, field } = await mount(tagField({ defaultValue: ["a"] }));
    await userEvent.click(input);
    await userEvent.keyboard("{Backspace}");
    const chip = chips()[0] as HTMLElement;
    expect(getComputedStyle(chip).backgroundColor).toBe(resolve(SELECTED, "background-color"));
    expect(getComputedStyle(field).outlineWidth).toBe("2px");
    expect(getComputedStyle(field).outlineColor).toBe(resolve("var(--ow-focus)"));
  });

  test("arrow keys move between the chips and back to the input; typing returns there", async () => {
    const { input, chips } = await mount(tagField({ defaultValue: ["a", "b", "c"] }));
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(chips()[2]);
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(document.activeElement).toBe(chips()[0]);
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(chips()[1]);
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(input);
    await userEvent.keyboard("{ArrowLeft}{Home}");
    expect(document.activeElement).toBe(chips()[0]);
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(document.activeElement).toBe(input);
    await userEvent.keyboard("{ArrowLeft}x");
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe("x");
  });

  test("the arrows follow the reading direction", async () => {
    const { input, chips } = await mount(
      <div dir="rtl">
        <TagInput aria-label="Tags" defaultValue={["a", "b"]} />
      </div>,
    );
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(chips()[1]);
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(chips()[0]);
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(document.activeElement).toBe(input);
  });

  test("Delete removes the chip with focus and selects the next", async () => {
    const { input, chips, tags } = await mount(tagField({ defaultValue: ["a", "b", "c"] }));
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{Delete}");
    await expect.poll(tags).toEqual(["a", "c"]);
    expect(document.activeElement).toBe(chips()[1]);
    await userEvent.keyboard("{Delete}");
    await expect.poll(tags).toEqual(["a"]);
    expect(document.activeElement).toBe(input);
  });

  test("a remove button removes its chip and leaves focus in the input", async () => {
    const { screen, input, tags } = await mount(tagField({ defaultValue: ["a", "b"] }));
    await userEvent.click(screen.getByRole("button", { name: "Remove a" }));
    await expect.poll(tags).toEqual(["b"]);
    expect(document.activeElement).toBe(input);
  });

  test("labels translate the remove button and the announcements", async () => {
    const { screen, input, status } = await mount(
      tagField({
        defaultValue: ["a"],
        labels: {
          remove: (tag) => `Hapus ${tag}`,
          added: (list) => `${list.join(", ")} ditambahkan`,
          removed: (tag) => `${tag} dihapus`,
        },
      }),
    );
    expect(screen.getByRole("button", { name: "Hapus a" }).element()).toBeTruthy();
    await userEvent.type(input, "b{Enter}");
    expect(status()).toBe("b ditambahkan");
    await userEvent.click(screen.getByRole("button", { name: "Hapus a" }));
    await expect.poll(status).toBe("a dihapus");
  });

  test("validate rejects with a message: the field turns invalid and keeps the text until it changes", async () => {
    const onReject = vi.fn();
    const validate = (tag: string) => (tag.length > 3 ? "Four letters at most" : null);
    const { screen, field, input, tags, status } = await mount(
      tagField({ validate, onReject, "aria-describedby": "hint" }),
    );
    await userEvent.type(input, "toolong{Enter}");
    expect(tags()).toEqual([]);
    expect(input.value).toBe("toolong");
    expect(field.hasAttribute("data-invalid")).toBe(true);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    const error = screen.container.querySelector(".ow-tag-input__error") as HTMLElement;
    expect(error.textContent).toBe("Four letters at most");
    expect(error.className).toBe("ow-tag-input__error");
    expect(input.getAttribute("aria-describedby")).toBe(`hint ${error.id}`);
    expect(status()).toBe("Four letters at most");
    expect(onReject).toHaveBeenCalledWith({
      reason: "invalid",
      tag: "toolong",
      message: "Four letters at most",
    });
    expect(getComputedStyle(field).backgroundColor).toBe(resolve(CRITICAL, "background-color"));
    await userEvent.keyboard("{Backspace}");
    expect(field.hasAttribute("data-invalid")).toBe(false);
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    expect(screen.container.querySelector(".ow-tag-input__error")).toBeNull();
    expect(input.getAttribute("aria-describedby")).toBe("hint");
  });

  test("validate returning false uses the invalid label; a paste adds what passes", async () => {
    const { screen, input, tags } = await mount(tagField({ validate: (tag) => tag !== "bad" }));
    await userEvent.click(input);
    paste(input, "ok, bad, fine");
    await expect.poll(tags).toEqual(["ok", "fine"]);
    expect(input.value).toBe("bad");
    expect(screen.container.querySelector(".ow-tag-input__error")?.textContent).toBe(
      "bad can't be added",
    );
  });

  test("a delimiter that arrives without its key (a phone keyboard) still commits", async () => {
    const { input, tags } = await mount(tagField());
    await userEvent.fill(input, "a, b");
    expect(tags()).toEqual(["a"]);
    expect(input.value).toBe(" b");
  });

  test("rejected text put back keeps its delimiters until a new one is typed", async () => {
    const { input, tags } = await mount(tagField({ validate: (tag) => !tag.startsWith("bad") }));
    await userEvent.click(input);
    paste(input, "bad1, ok, bad2");
    await expect.poll(tags).toEqual(["ok"]);
    expect(input.value).toBe("bad1, bad2");
    await userEvent.type(input, "x");
    expect(tags()).toEqual(["ok"]);
    expect(input.value).toBe("bad1, bad2x");
  });

  test("maxTags rejects one more with the limit message; removing one clears it", async () => {
    const { screen, input, tags, field } = await mount(
      tagField({ defaultValue: ["a", "b"], maxTags: 2 }),
    );
    await userEvent.type(input, "c{Enter}");
    expect(tags()).toEqual(["a", "b"]);
    expect(screen.container.querySelector(".ow-tag-input__error")?.textContent).toBe(
      "Up to 2 tags",
    );
    expect(field.hasAttribute("data-invalid")).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Remove a" }));
    await expect.poll(() => field.hasAttribute("data-invalid")).toBe(false);
  });

  test("a duplicate is not added: its twin shakes, and it is announced", async () => {
    const { input, tags, chips, status, field } = await mount(
      tagField({ defaultValue: ["React", "Vue"] }),
    );
    await userEvent.type(input, "react{Enter}");
    expect(tags()).toEqual(["React", "Vue"]);
    expect(input.value).toBe("");
    const twin = chips()[0] as HTMLElement;
    expect(twin.hasAttribute("data-duplicate")).toBe(true);
    expect(getComputedStyle(twin).animationName).toBe("ow-input-shake");
    expect(field.hasAttribute("data-invalid")).toBe(false);
    expect(status()).toBe("React is already added");
    await expect.poll(() => twin.hasAttribute("data-duplicate"), { timeout: 1000 }).toBe(false);
  });

  test("allowDuplicates lets a twin in", async () => {
    const { input, tags } = await mount(tagField({ defaultValue: ["a"], allowDuplicates: true }));
    await userEvent.type(input, "a{Enter}");
    expect(tags()).toEqual(["a", "a"]);
  });

  test("normalize replaces the default tidy-up", async () => {
    const { input, tags } = await mount(
      tagField({ normalize: (text) => text.trim().toLowerCase().replace(/\s+/g, "-") }),
    );
    await userEvent.type(input, "  Design System {Enter}");
    expect(tags()).toEqual(["design-system"]);
  });

  test("works controlled", async () => {
    function Controlled() {
      const [value, setValue] = useState<string[]>(["a"]);
      return (
        <>
          <TagInput aria-label="Tags" value={value} onValueChange={setValue} />
          <output>{value.join("|")}</output>
          <button type="button" onClick={() => setValue(["x", "y"])}>
            Set
          </button>
        </>
      );
    }
    const { screen, input, tags } = await mount(<Controlled />);
    await userEvent.type(input, "b{Enter}");
    expect(screen.container.querySelector("output")?.textContent).toBe("a|b");
    await userEvent.click(screen.getByRole("button", { name: "Set" }));
    await land();
    expect(tags()).toEqual(["x", "y"]);
  });

  test("a controlled value that does not change keeps the chips as they were", async () => {
    const { input, tags } = await mount(tagField({ value: ["a"] }));
    await userEvent.type(input, "b{Enter}");
    expect(tags()).toEqual(["a"]);
  });

  test("leaving the field commits the text; moving to a chip does not", async () => {
    const { screen, input, tags } = await mount(
      <>
        <TagInput aria-label="Tags" defaultValue={["a"]} />
        <button type="button">Save</button>
      </>,
    );
    await userEvent.type(input, "draft");
    await userEvent.keyboard("{Home}{ArrowLeft}");
    expect(tags()).toEqual(["a"]);
    await userEvent.keyboard("{End}");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(tags()).toEqual(["a", "draft"]);
  });

  test("addOnBlur={false} keeps the text in the input", async () => {
    const { screen, input, tags } = await mount(
      <>
        <TagInput aria-label="Tags" addOnBlur={false} />
        <button type="button">Away</button>
      </>,
    );
    await userEvent.type(input, "draft");
    await userEvent.click(screen.getByRole("button", { name: "Away" }));
    expect(tags()).toEqual([]);
    expect(input.value).toBe("draft");
  });

  test("a press on the field's own space puts the caret in the input", async () => {
    const { field, input } = await mount(
      <div style={{ inlineSize: 400 }}>
        <TagInput aria-label="Tags" defaultValue={["a"]} />
      </div>,
    );
    const box = field.getBoundingClientRect();
    await userEvent.click(field, { position: { x: 2, y: box.height / 2 } });
    expect(document.activeElement).toBe(input);
  });

  test("submits each tag as a hidden input under its name", async () => {
    const screen = await render(
      <form>
        <TagInput aria-label="Tags" name="tags" defaultValue={["a", "b c"]} />
      </form>,
    );
    const form = screen.container.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).getAll("tags")).toEqual(["a", "b c"]);
    const input = screen.container.querySelector(".ow-tag-input__input") as HTMLInputElement;
    expect(input.name).toBe("");
  });

  test("disabled: dim, no typing, no removing, nothing submitted", async () => {
    const { screen, field, input } = await mount(
      <form>
        <TagInput aria-label="Tags" name="tags" disabled defaultValue={["a"]} />
      </form>,
    );
    expect(field.hasAttribute("data-disabled")).toBe(true);
    expect(input.disabled).toBe(true);
    expect(getComputedStyle(field).opacity).toBe("0.5");
    const remove = screen.getByRole("button", { name: "Remove a" }).element() as HTMLButtonElement;
    expect(remove.disabled).toBe(true);
    const form = screen.container.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).getAll("tags")).toEqual([]);
  });

  test("readOnly: chips without remove buttons, and keys remove nothing", async () => {
    const { screen, field, input, tags } = await mount(
      tagField({ readOnly: true, defaultValue: ["a", "b"] }),
    );
    expect(field.hasAttribute("data-readonly")).toBe(true);
    expect(input.readOnly).toBe(true);
    expect(screen.container.querySelector(".ow-tag-input__chip-remove")).toBeNull();
    await userEvent.click(input);
    await userEvent.keyboard("{Backspace}{Backspace}{Delete}");
    expect(tags()).toEqual(["a", "b"]);
  });

  test("in a Field: the label names and focuses the input, and the Field's invalid shows on the field", async () => {
    const { screen, field, input } = await mount(
      <Field.Root invalid>
        <Field.Label>Topics</Field.Label>
        <TagInput defaultValue={["a"]} />
        <Field.Description>Press Enter to add.</Field.Description>
      </Field.Root>,
    );
    expect(screen.getByRole("textbox", { name: "Topics" }).element()).toBe(input);
    await expect.poll(() => field.hasAttribute("data-invalid")).toBe(true);
    // Invalid from the start: no shake.
    expect(field.hasAttribute("data-armed")).toBe(false);
    expect(field.getAnimations()).toHaveLength(0);
    const description = screen.getByText("Press Enter to add.").element();
    expect(input.getAttribute("aria-describedby")).toContain(description.id);
    await userEvent.click(screen.getByText("Topics"));
    expect(document.activeElement).toBe(input);
  });

  test("in a disabled Field, the field is disabled too", async () => {
    const { field, input } = await mount(
      <Field.Root disabled>
        <Field.Label>Topics</Field.Label>
        <TagInput defaultValue={["a"]} />
      </Field.Root>,
    );
    expect(input.disabled).toBe(true);
    await expect.poll(() => field.hasAttribute("data-disabled")).toBe(true);
  });

  test("a field that becomes invalid shakes once; a second rejection shakes it again", async () => {
    const { field, input } = await mount(tagField({ validate: () => "No" }));
    const shakes = () =>
      field.getAnimations().filter((a) => (a as CSSAnimation).animationName === "ow-input-shake");
    await expect.poll(() => field.hasAttribute("data-armed")).toBe(true);
    await userEvent.type(input, "x{Enter}");
    expect(shakes()).toHaveLength(1);
    for (const animation of field.getAnimations()) animation.finish();
    expect(shakes()).toHaveLength(0);
    await userEvent.keyboard("{Enter}");
    expect(shakes()).toHaveLength(1);
  });

  test("blinks instead of shaking under reduced motion; a new chip still fades in, as it never moves", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const { field, input, chips } = await mount(tagField({ validate: (t) => t !== "x" }));
    await expect.poll(() => field.hasAttribute("data-armed")).toBe(true);
    await userEvent.type(input, "x{Enter}");
    expect(getComputedStyle(field).animationName).toBe("ow-input-blink");
    await userEvent.fill(input, "");
    await userEvent.type(input, "y{Enter}");
    const chip = chips()[0] as HTMLElement;
    chip.setAttribute("data-entering", "");
    chip.setAttribute("data-starting-style", "");
    expect(getComputedStyle(chip).transitionProperty).toBe("background-color, box-shadow");
    expect(getComputedStyle(chip).transform).toBe("none");
  });

  test("a new chip's text is there at once, while its fill, shadow, and remove button fade in", async () => {
    const { input, field, chips } = await mount(tagField({ defaultValue: ["a"] }));
    // Chips there from the start do not enter, and nothing on a chip transitions at rest.
    expect(field.querySelector("[data-starting-style], [data-entering]")).toBeNull();
    const still = chips()[0] as HTMLElement;
    expect(getComputedStyle(still).transitionDuration).toBe("0s");
    // A layer only while the duplicate shake runs, not per chip at rest.
    expect(getComputedStyle(still).willChange).toBe("auto");
    still.setAttribute("data-duplicate", "");
    expect(getComputedStyle(still).willChange).toBe("transform");
    still.removeAttribute("data-duplicate");

    // Its starting style, as the first frame draws it: the text in full, the pill not yet there. A
    // new chip is born with it; this one takes it before it may transition, as a new one does.
    still.setAttribute("data-starting-style", "");
    void getComputedStyle(still).backgroundColor;
    still.setAttribute("data-entering", "");
    const remove = still.querySelector(".ow-tag-input__chip-remove") as HTMLElement;
    const first = getComputedStyle(still);
    expect(first.opacity).toBe("1");
    expect(first.transform).toBe("none");
    expect(first.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(first.boxShadow).toBe("none");
    expect(first.transitionProperty).toBe("background-color, box-shadow");
    expect(first.transitionDuration).toBe("0.15s, 0.15s");
    expect(getComputedStyle(remove).opacity).toBe("0");
    expect(getComputedStyle(remove).transitionProperty).toBe("opacity");
    still.removeAttribute("data-starting-style");
    still.removeAttribute("data-entering");

    // A typed tag goes through it, and lets go of it once its fade is done.
    await userEvent.type(input, "b{Enter}");
    const entering = chips()[1] as HTMLElement;
    expect(getComputedStyle(entering).opacity).toBe("1");
    await land();
    await expect.poll(() => entering.hasAttribute("data-entering")).toBe(false);
    expect(getComputedStyle(entering).transitionDuration).toBe("0s");
    expect(getComputedStyle(entering).backgroundColor).toBe(
      getComputedStyle(still).backgroundColor,
    );
  });

  test("a removed chip goes at once: the input closes up in the same frame", async () => {
    const { input, field, screen, chips } = await mount(
      tagField({ defaultValue: ["alpha", "beta", "gamma"] }),
    );
    const start = input.getBoundingClientRect().left;
    const gone = chips()[0] as HTMLElement;
    const clicked = edgeAfter("click", input);
    await userEvent.click(screen.getByRole("button", { name: "Remove alpha" }));
    expect(gone.isConnected).toBe(false);
    expect(chips()).toHaveLength(2);
    expect(clicked.x).toBeLessThan(start);
    expect(document.getAnimations()).toHaveLength(0);
    expect(document.activeElement).toBe(input);

    // Backspace twice: the first selects the last chip, the second removes it, at once.
    const before = input.getBoundingClientRect().left;
    await userEvent.keyboard("{Backspace}");
    expect(document.activeElement).toBe(chips()[1]);
    const pressed = edgeAfter("keydown", input);
    await userEvent.keyboard("{Backspace}");
    expect(chips()).toHaveLength(1);
    expect(pressed.x).toBeLessThan(before);
    expect(document.activeElement).toBe(chips()[0]);
    expect(field.querySelector("[data-ending-style]")).toBeNull();
  });

  test("the field is Input's tint in light and dark; chips are raised pills", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const { field, chips } = await mount(tagField({ defaultValue: ["a"] }));
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect(getComputedStyle(field).backgroundColor).toBe(resolve(TINT, "background-color"));
      expect(getComputedStyle(field).boxShadow).toBe("none");
      const chip = chips()[0] as HTMLElement;
      expect(getComputedStyle(chip).backgroundColor).toBe(
        resolve("var(--ow-raised-bg)", "background-color"),
      );
      expect(getComputedStyle(chip).boxShadow).toBe(
        resolve("var(--ow-surface-shadow)", "box-shadow"),
      );
    }
  });

  test("forced colors keep the edge, the ring, and a ring on the selected chip", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    const { field, input, chips } = await mount(tagField({ defaultValue: ["a"] }));
    await commands.setForcedColors("active");
    expect(getComputedStyle(field).outlineWidth).toBe("1px");
    expect(getComputedStyle(field).outlineStyle).toBe("solid");
    await userEvent.click(input);
    await userEvent.keyboard("{Backspace}");
    expect(getComputedStyle(chips()[0] as HTMLElement).outlineWidth).toBe("2px");
  });

  test("more contrast brings the field's edge back", async () => {
    onTestFinished(() => commands.setContrast("no-preference"));
    const { field } = await mount(tagField());
    await commands.setContrast("more");
    expect(getComputedStyle(field).boxShadow).toContain("inset");
  });

  test("ref reaches the text input; className and style the field", async () => {
    const ref = createRef<HTMLInputElement>();
    const { field, input } = await mount(
      <TagInput aria-label="Tags" ref={ref} className="mine" style={{ inlineSize: 222 }} />,
    );
    expect(ref.current).toBe(input);
    expect(field.classList.contains("mine")).toBe(true);
    expect(field.getBoundingClientRect().width).toBe(222);
  });

  test("renders on the server", () => {
    const html = renderToString(<TagInput aria-label="Tags" defaultValue={["a"]} name="t" />);
    expect(html).toContain('class="ow-tag-input ow-tag-input--md"');
    expect(html).toContain("Remove a");
  });

  test("has no axe violations in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <TagInput aria-label="Tags" defaultValue={["design", "research"]} />
        <TagInput aria-label="Fixed" readOnly defaultValue={["a"]} />
        <TagInput aria-label="Off" disabled defaultValue={["a"]} />
        <TagInput aria-label="Bad" invalid defaultValue={["a"]} />
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });

  test("runs no rAF and no animations when idle", async () => {
    const { input } = await mount(tagField({ defaultValue: ["a"] }));
    await userEvent.type(input, "b{Enter}");
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});
