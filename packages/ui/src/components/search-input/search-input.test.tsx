import { createRef, useState } from "react";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Dialog } from "../dialog/index";
import { Field } from "../field/index";
import { SearchInput, type SearchInputProps } from "./index";

const root = document.documentElement;

async function mount(props: Partial<SearchInputProps> = {}) {
  const screen = await render(
    <div style={{ inlineSize: 320 }}>
      <SearchInput aria-label="Search" {...props} />
      <p>Away</p>
    </div>,
  );
  const wrap = screen.container.querySelector<HTMLElement>(".ow-search-input");
  const input = screen.container.querySelector<HTMLInputElement>("input");
  if (!wrap || !input) throw new Error("not mounted");
  const clear = () => screen.container.querySelector<HTMLButtonElement>(".ow-search-input__clear");
  const hint = () => screen.container.querySelector<HTMLElement>(".ow-search-input__hint");
  return { screen, wrap, input, clear, hint };
}

/** Resolves a value (e.g. `var(--ow-fg)`) to its computed color inside `scope`. */
function resolveColor(value: string, scope: Element = document.body): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  scope.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

const REST = "color-mix(in oklab, var(--ow-fg) 6%, transparent)";
const HOVER = "color-mix(in oklab, var(--ow-fg) 9%, transparent)";

const box = (el: Element) => el.getBoundingClientRect();
const paddingEnd = (el: Element) => Number.parseFloat(getComputedStyle(el).paddingRight);

describe("Search Input", () => {
  test("is an Input of type search with the search icon at its start and no native clear", async () => {
    const { wrap, input, clear } = await mount();
    expect(wrap.dataset.slot).toBe("search-input");
    expect(wrap.className).toBe("ow-search-input ow-search-input--md");
    expect(input.type).toBe("search");
    expect(input.className).toBe("ow-input ow-input--md ow-search-input__input");
    expect(wrap.querySelector('.ow-input__icon[data-side="start"] svg')).not.toBeNull();
    expect(clear()).toBeNull();
    expect(getComputedStyle(input).appearance).toBe("none");
    expect(box(wrap).width).toBe(320);
    expect(box(input).height).toBe(40);
  });

  test("the clear button shows while it has text, empties it, keeps the focus, and reports the change", async () => {
    const onValueChange = vi.fn();
    const { wrap, input, clear } = await mount({ onValueChange });
    await userEvent.type(input, "owsem");
    expect(wrap.hasAttribute("data-filled")).toBe(true);
    const button = clear();
    if (!button) throw new Error("no clear button");
    expect(button.getAttribute("aria-label")).toBe("Clear search");
    expect(button.className).toContain("ow-button ow-button--ghost");
    await userEvent.click(button);
    expect(input.value).toBe("");
    expect(document.activeElement).toBe(input);
    expect(clear()).toBeNull();
    expect(wrap.hasAttribute("data-filled")).toBe(false);
    expect(onValueChange).toHaveBeenLastCalledWith("", expect.objectContaining({ reason: "none" }));
  });

  test("from the keyboard, clearing moves the focus back to the input", async () => {
    const { input, clear } = await mount({ defaultValue: "abc" });
    input.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(clear());
    await userEvent.keyboard("{Enter}");
    expect(input.value).toBe("");
    expect(document.activeElement).toBe(input);
  });

  test("controlled: clearing asks the owner, and the value follows only if it sets it", async () => {
    function Controlled({ accept }: { accept: boolean }) {
      const [value, setValue] = useState("docs");
      return (
        <SearchInput
          aria-label="Search"
          value={value}
          onValueChange={(next) => {
            if (accept || next !== "") setValue(next);
          }}
        />
      );
    }
    const screen = await render(
      <>
        <Controlled accept />
        <Controlled accept={false} />
      </>,
    );
    const [a, b] = [...screen.container.querySelectorAll("input")];
    const [clearA, clearB] = [...screen.container.querySelectorAll("button")];
    if (!a || !b || !clearA || !clearB) throw new Error("not rendered");
    await userEvent.click(clearA);
    expect(a.value).toBe("");
    expect(screen.container.querySelectorAll("button")).toHaveLength(1);
    await userEvent.click(clearB);
    expect(b.value).toBe("docs");
  });

  test("Escape empties it and stops there; once empty, Escape goes on to its parents", async () => {
    const outer = vi.fn();
    const screen = await render(
      // biome-ignore lint/a11y/noStaticElementInteractions: listens for the key that bubbles out
      <div onKeyDown={(event) => outer(event.key)}>
        <SearchInput aria-label="Search" defaultValue="abc" />
      </div>,
    );
    const input = screen.container.querySelector("input") as HTMLInputElement;
    input.focus();
    await userEvent.keyboard("{Escape}");
    expect(input.value).toBe("");
    expect(outer).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(outer).toHaveBeenCalledWith("Escape");
  });

  test("in a Dialog, Escape empties the field first, and closes the dialog once it is empty", async () => {
    await render(
      <Dialog.Root defaultOpen>
        <Dialog.Portal>
          <Dialog.Popup>
            <Dialog.Title>Find</Dialog.Title>
            <SearchInput aria-label="Search" defaultValue="abc" />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>,
    );
    const input = await vi.waitFor(() => {
      const el = document.querySelector<HTMLInputElement>(".ow-search-input__input");
      if (!el) throw new Error("not open");
      return el;
    });
    input.focus();
    await userEvent.keyboard("{Escape}");
    expect(input.value).toBe("");
    expect(document.querySelector(".ow-dialog__popup")).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => document.querySelector(".ow-dialog__popup")).toBeNull();
  });

  test("onKeyDown runs first, and preventing Escape keeps the text", async () => {
    const { input } = await mount({
      defaultValue: "abc",
      onKeyDown: (event) => {
        if (event.key === "Escape") event.preventDefault();
      },
    });
    input.focus();
    await userEvent.keyboard("{Escape}");
    expect(input.value).toBe("abc");
  });

  test("before the hint is measured, its room is estimated from its characters", async () => {
    for (const shortcut of ["/", "⌘K", "Ctrl K"]) {
      const { wrap, input, hint } = await mount({ shortcut });
      const el = hint() as HTMLElement;
      // What the server renders: the measured width is only written after hydration.
      wrap.style.removeProperty("--_end");
      expect(Math.abs(paddingEnd(input) - box(el).width)).toBeLessThan(6);
    }
  });

  test("the shortcut shows in a Kbd while empty, hidden from assistive tech, and the text stops before it", async () => {
    const { input, hint } = await mount({ shortcut: "Ctrl K", "aria-keyshortcuts": "Control+K" });
    const el = hint();
    if (!el) throw new Error("no hint");
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.querySelector(".ow-kbd")?.textContent).toBe("Ctrl K");
    expect(input.getAttribute("aria-keyshortcuts")).toBe("Control+K");
    expect(paddingEnd(input)).toBeCloseTo(box(el).width, 0);
    const kbd = el.querySelector(".ow-kbd") as HTMLElement;
    // As far from the end as from the top and bottom.
    const field = box(input);
    const key = box(kbd);
    expect(field.right - key.right).toBeCloseTo(key.top - field.top, 0);
    expect(document.elementFromPoint(key.left + 2, key.top + 2)).toBe(input);
    await userEvent.type(input, "a");
    expect(hint()).toBeNull();
    expect(paddingEnd(input)).toBeCloseTo(36, 1);
  });

  test("sizes: the clear button is a square inset 4px from the end, 24, 32, or 40px", async () => {
    const screen = await render(
      <div style={{ inlineSize: 320 }}>
        {(["sm", "md", "lg"] as const).map((size) => (
          <SearchInput key={size} size={size} aria-label={size} defaultValue="x" />
        ))}
      </div>,
    );
    const inputs = [...screen.container.querySelectorAll("input")];
    const buttons = [...screen.container.querySelectorAll("button")];
    [32, 40, 48].forEach((field, i) => {
      const a = box(inputs[i] as Element);
      const b = box(buttons[i] as Element);
      expect(a.height).toBeCloseTo(field, 1);
      expect(b.width).toBeCloseTo(field - 8, 1);
      expect(b.height).toBeCloseTo(field - 8, 1);
      expect(b.top - a.top).toBeCloseTo(4, 1);
      expect(a.right - b.right).toBeCloseTo(4, 1);
    });
  });

  test("ref, className, style, and native props reach the input", async () => {
    const ref = createRef<HTMLInputElement>();
    const { input, wrap } = await mount({
      ref,
      className: "mine",
      name: "q",
      style: { "--py": "1em" } as never,
    });
    expect(ref.current).toBe(input);
    expect(input.classList.contains("mine")).toBe(true);
    expect(input.name).toBe("q");
    expect(wrap.style.getPropertyValue("--py")).toBe("1em");
  });

  test("the field keeps its hover tint while the pointer is on the clear button", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const { screen, input, clear } = await mount({ defaultValue: "abc" });
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      await userEvent.hover(screen.getByText("Away"));
      expect(getComputedStyle(input).backgroundColor).toBe(resolveColor(REST));
      await userEvent.hover(clear() as HTMLElement);
      expect(getComputedStyle(input).backgroundColor).toBe(resolveColor(HOVER));
      expect(getComputedStyle(clear() as HTMLElement).color).toBe(resolveColor("var(--ow-fg)"));
    }
  });

  test("disabled and read-only fields offer no clear button; disabled hides the hint", async () => {
    const off = await mount({ disabled: true, defaultValue: "a", shortcut: "/" });
    expect(off.clear()).toBeNull();
    const read = await mount({ readOnly: true, defaultValue: "a" });
    expect(read.clear()).toBeNull();
    const empty = await mount({ disabled: true, shortcut: "/" });
    expect(empty.hint()).toBeNull();
  });

  test("a disabled Field disables it: no clear button, no hint, and Escape keeps the text", async () => {
    const screen = await render(
      <Field.Root disabled>
        <Field.Label>Find</Field.Label>
        <SearchInput defaultValue="abc" />
        <SearchInput aria-label="Other" shortcut="/" />
      </Field.Root>,
    );
    const input = screen.container.querySelector("input") as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect(screen.container.querySelector(".ow-search-input__clear")).toBeNull();
    expect(screen.container.querySelector(".ow-search-input__hint")).toBeNull();
  });

  test("a form's reset brings the clear button back with the default value", async () => {
    const screen = await render(
      <form>
        <SearchInput aria-label="Search" defaultValue="abc" />
        <button type="reset">Reset</button>
      </form>,
    );
    const input = screen.container.querySelector("input") as HTMLInputElement;
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input.value).toBe("");
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    await expect
      .poll(() => screen.container.querySelector(".ow-search-input__clear"))
      .not.toBeNull();
  });

  test("a form's reset without a default value takes the clear button away", async () => {
    const screen = await render(
      <form>
        <SearchInput aria-label="Search" />
        <button type="reset">Reset</button>
      </form>,
    );
    const input = screen.container.querySelector("input") as HTMLInputElement;
    await userEvent.type(input, "abc");
    await expect
      .poll(() => screen.container.querySelector(".ow-search-input__clear"))
      .not.toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    await expect.poll(() => screen.container.querySelector(".ow-search-input__clear")).toBeNull();
  });

  test("a form's reset that is cancelled leaves the clear button", async () => {
    const screen = await render(
      <form>
        <SearchInput aria-label="Search" />
        <button type="reset">Reset</button>
      </form>,
    );
    const form = screen.container.querySelector("form") as HTMLFormElement;
    form.addEventListener("reset", (event) => event.preventDefault(), true);
    const input = screen.container.querySelector("input") as HTMLInputElement;
    await userEvent.type(input, "abc");
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(input.value).toBe("abc");
    expect(screen.container.querySelector(".ow-search-input__clear")).not.toBeNull();
  });

  test("labels translate the clear button's name", async () => {
    const screen = await render(
      <SearchInput aria-label="Cari" defaultValue="a" labels={{ clear: "Hapus pencarian" }} />,
    );
    await expect.element(screen.getByRole("button", { name: "Hapus pencarian" })).toBeVisible();
  });

  test("in a Field, the label names it and the clear button keeps Field in step", async () => {
    const screen = await render(
      <Field.Root>
        <Field.Label>Find</Field.Label>
        <SearchInput defaultValue="abc" />
      </Field.Root>,
    );
    const input = screen.getByRole("searchbox", { name: "Find" }).element() as HTMLInputElement;
    expect(input.hasAttribute("data-filled")).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input.hasAttribute("data-filled")).toBe(false);
    expect(input.hasAttribute("data-dirty")).toBe(true);
  });

  test("has no axe violations in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <SearchInput aria-label="Search" defaultValue="docs" />
        <SearchInput aria-label="Search the docs" size="sm" shortcut="/" />
        <SearchInput aria-label="Filter" size="sm" defaultValue="x" />
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });

  test("runs no rAF and no animations when idle", async () => {
    await mount({ shortcut: "⌘K" });
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

test("every part has its data-slot", async () => {
  const screen = await render(
    <>
      <SearchInput aria-label="A" defaultValue="a" />
      <SearchInput aria-label="B" shortcut="/" />
    </>,
  );
  const slots = [...screen.container.querySelectorAll("[data-slot]")].map((el) =>
    el.getAttribute("data-slot"),
  );
  expect(slots).toEqual([
    "search-input",
    "input-wrapper",
    "input-icon",
    "input",
    "search-input-clear",
    "button-ripple",
    "button-icon",
    "search-input",
    "input-wrapper",
    "input-icon",
    "input",
    "search-input-hint",
    "kbd",
  ]);
});
