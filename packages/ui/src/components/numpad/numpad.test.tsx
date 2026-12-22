import { createRef, type ReactNode, type Ref, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { composite, contrast, resolvedColor } from "../../../test/contrast.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Form } from "../form";
import { Numpad } from "./index";
import { applyAction, type NumpadAction, type NumpadRules } from "./numpad-value";

const root = document.documentElement;
const RULES: NumpadRules = { allowLeadingZeros: false, maxFractionDigits: 2 };

/** Types keys into a value, as the keypad does: digits, ",", "<" (delete), and "C". */
function typed(keys: string[], rules: Partial<NumpadRules> = {}, from = "") {
  return keys.reduce((value, key) => {
    const action: NumpadAction =
      key === ","
        ? { type: "decimal" }
        : key === "<"
          ? { type: "delete" }
          : key === "C"
            ? { type: "clear" }
            : { type: "digit", digits: key };
    return applyAction(value, action, { ...RULES, ...rules });
  }, from);
}

async function mount(ui: ReactNode) {
  const screen = await render(ui);
  const q = (selector: string) => screen.container.querySelector(selector) as HTMLElement;
  return {
    screen,
    q,
    pad: () => q("[data-slot=numpad]"),
    keys: () => [...screen.container.querySelectorAll<HTMLButtonElement>("[data-key]")],
    key: (name: string) => q(`[data-key="${name}"]`) as HTMLButtonElement,
    display: () => q("[data-slot=numpad-display]"),
    text: () => (q("[data-slot=numpad-display]").textContent ?? "").replaceAll("\u00a0", " "),
  };
}

const press = async (key: (name: string) => HTMLElement, names: string[]) => {
  for (const name of names) await userEvent.click(key(name));
};

describe("Numpad's value rules", () => {
  test("an amount has no leading zeros, whatever key types them", () => {
    expect(typed(["0"])).toBe("0");
    expect(typed(["00"])).toBe("0");
    expect(typed(["000"])).toBe("0");
    expect(typed(["0", "000"])).toBe("0");
    expect(typed(["0", "7"])).toBe("7");
    expect(typed(["000", "5"])).toBe("5");
    expect(typed(["5", "000"])).toBe("5000");
  });

  test("a code keeps its zeros", () => {
    const code = { allowLeadingZeros: true };
    expect(typed(["0", "0", "7"], code)).toBe("007");
    expect(typed(["000", "00"], code)).toBe("00000");
  });

  test("maxLength counts digits, not the separator, and a key that would pass it adds nothing", () => {
    expect(typed(["1", "2", "3", "4"], { maxLength: 3 })).toBe("123");
    expect(typed(["1", "2", "000"], { maxLength: 4 })).toBe("12");
    expect(typed(["1", ",", "5", "7"], { maxLength: 3 })).toBe("1.57");
    expect(typed(["0", "7"], { maxLength: 1 })).toBe("7");
    expect(typed(["1", "2", ","], { maxLength: 2 })).toBe("12");
  });

  test("one separator, at most maxFractionDigits after it, and 0. on nothing", () => {
    expect(typed([","])).toBe("0.");
    expect(typed([",", "0", "5"])).toBe("0.05");
    expect(typed(["1", ",", ",", "5"])).toBe("1.5");
    expect(typed(["1", ",", "2", "3", "4"])).toBe("1.23");
    expect(typed(["1", ",", "000"])).toBe("1.");
    expect(typed(["1", ",", "2", "3"], { maxFractionDigits: 1 })).toBe("1.2");
    expect(typed(["1", ","], { maxFractionDigits: 0 })).toBe("1");
    expect(typed([",", "0"])).toBe("0.0");
  });

  test("delete takes the last character, and clear all of them", () => {
    expect(typed(["<"])).toBe("");
    expect(typed(["1", ",", "<"])).toBe("1");
    expect(typed([",", "<"])).toBe("0");
    expect(typed(["1", "2", "C"])).toBe("");
  });
});

describe("Numpad", () => {
  test("the shortest use draws twelve keys, 1 2 3 on top, in a named group", async () => {
    const { pad, keys } = await mount(<Numpad.Root aria-label="Amount" />);
    expect(pad().getAttribute("role")).toBe("group");
    expect(keys().map((key) => key.dataset.key)).toEqual(
      "1 2 3 4 5 6 7 8 9 clear 0 backspace".split(" "),
    );
    const top = keys()
      .slice(0, 3)
      .map((key) => Math.round(key.getBoundingClientRect().top));
    expect(new Set(top).size).toBe(1);
    for (const key of keys()) expect(key.type).toBe("button");
  });

  test("uncontrolled: pressing keys changes the value, with the reason", async () => {
    const onValueChange = vi.fn();
    const { key, text } = await mount(
      <Numpad.Root aria-label="Amount" defaultValue="4" onValueChange={onValueChange}>
        <Numpad.Display />
        <Numpad.Keys />
      </Numpad.Root>,
    );
    await press(key, ["2", "0", "backspace"]);
    expect(text()).toBe("42");
    expect(onValueChange.mock.calls.map(([value, details]) => [value, details.reason])).toEqual([
      ["42", "digit"],
      ["420", "digit"],
      ["42", "delete"],
    ]);
    expect(onValueChange.mock.calls[0]?.[1].trigger).toBe(key("2"));
    await press(key, ["clear"]);
    expect(onValueChange.mock.lastCall?.[1].reason).toBe("clear");
    expect(text()).toBe("0");
  });

  test("controlled: the value is the app's, and cancel() keeps it", async () => {
    function App({ cancel }: { cancel: boolean }) {
      const [value, setValue] = useState("1");
      return (
        <Numpad.Root
          aria-label="Amount"
          value={value}
          onValueChange={(next, details) => (cancel ? details.cancel() : setValue(next))}
        >
          <Numpad.Display />
          <Numpad.Keys />
        </Numpad.Root>
      );
    }
    const { screen, key, text } = await mount(<App cancel={false} />);
    await press(key, ["2"]);
    expect(text()).toBe("12");
    await screen.rerender(<App cancel />);
    await press(key, ["3"]);
    expect(text()).toBe("12");
  });

  test("onValueComplete fires once, when the digits reach maxLength", async () => {
    const complete = vi.fn();
    const { key } = await mount(
      <Numpad.Root aria-label="PIN" maxLength={3} allowLeadingZeros onValueComplete={complete} />,
    );
    await press(key, ["0", "0"]);
    expect(complete).not.toHaveBeenCalled();
    await press(key, ["7", "8"]);
    expect(complete).toHaveBeenCalledTimes(1);
    expect(complete.mock.calls[0]?.[0]).toBe("007");
  });

  test("disabled keys do nothing; read only keys take focus and change nothing", async () => {
    const onValueChange = vi.fn();
    const { key, pad, screen } = await mount(
      <Numpad.Root aria-label="A" disabled onValueChange={onValueChange} />,
    );
    expect(key("1").disabled).toBe(true);
    expect(pad().hasAttribute("data-disabled")).toBe(true);
    await screen.rerender(<Numpad.Root aria-label="A" readOnly onValueChange={onValueChange} />);
    const one = key("1");
    expect(one.getAttribute("aria-disabled")).toBe("true");
    expect(getComputedStyle(one).pointerEvents).toBe("none");
    one.focus();
    await userEvent.keyboard("{Enter}5");
    expect(document.activeElement).toBe(one);
    expect(one.hasAttribute("data-held")).toBe(false);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  test("an app's own keys, variants, and handlers stay", async () => {
    const onClick = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    const ref = createRef<HTMLButtonElement>();
    const { key, text } = await mount(
      <Numpad.Root aria-label="A">
        <Numpad.Display />
        <Numpad.Keys className="my-keys">
          <Numpad.Key value="000" />
          <Numpad.Key value="1" variant="outline" onClick={onClick} ref={ref} className="my-key">
            one
          </Numpad.Key>
          <Numpad.Clear aria-label="Hapus semua" />
        </Numpad.Keys>
      </Numpad.Root>,
    );
    expect(key("000").textContent).toBe("000");
    expect(ref.current).toBe(key("1"));
    expect(key("1").classList.contains("my-key")).toBe(true);
    expect(key("1").dataset.variant).toBe("outline");
    expect(key("clear").getAttribute("aria-label")).toBe("Hapus semua");
    await press(key, ["1"]);
    expect(onClick).toHaveBeenCalled();
    expect(text()).toBe("0");
  });

  test("render, ref, className, and data-slot on every part", async () => {
    const rootRef = createRef<HTMLDivElement>();
    const display = createRef<HTMLOutputElement>();
    const keys = createRef<HTMLDivElement>();
    const { screen } = await mount(
      <Numpad.Root aria-label="A" ref={rootRef} className="r" render={<section />}>
        <Numpad.Display ref={display} className="d" mask />
        <Numpad.Keys ref={keys} className="k">
          <Numpad.Key value="1" />
          <Numpad.Decimal />
          <Numpad.Clear />
          <Numpad.Backspace />
        </Numpad.Keys>
      </Numpad.Root>,
    );
    expect(rootRef.current?.tagName).toBe("SECTION");
    expect(display.current?.tagName).toBe("OUTPUT");
    expect(keys.current?.classList.contains("k")).toBe(true);
    for (const slot of [
      "numpad",
      "numpad-display",
      "numpad-dots",
      "numpad-label",
      "numpad-keys",
      "numpad-key",
      "numpad-decimal",
      "numpad-clear",
      "numpad-backspace",
    ]) {
      expect(screen.container.querySelector(`[data-slot=${slot}]`), slot).not.toBeNull();
    }
  });
});

describe("Numpad's Display", () => {
  const rupiah: Intl.NumberFormatOptions = {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  };

  test("writes an amount for the locale, and 0 in the muted color while empty", async () => {
    const { key, text, display } = await mount(
      <Numpad.Root aria-label="Cash" locale="id-ID">
        <Numpad.Display format={rupiah} />
        <Numpad.Keys />
      </Numpad.Root>,
    );
    expect(text()).toBe("Rp 0");
    expect(display().hasAttribute("data-empty")).toBe(true);
    await press(key, ["5", "0", "0", "0", "0"]);
    expect(text()).toBe("Rp 50.000");
    expect(display().hasAttribute("data-empty")).toBe(false);
  });

  test("keeps the typed separator and digits of a fraction in sight", async () => {
    const { key, text } = await mount(
      <Numpad.Root aria-label="Kg" locale="id-ID">
        <Numpad.Display />
        <Numpad.Keys>
          <Numpad.Key value="1" />
          <Numpad.Key value="0" />
          <Numpad.Decimal />
        </Numpad.Keys>
      </Numpad.Root>,
    );
    expect(key("decimal").textContent).toBe(",");
    await press(key, ["1", "1", "1", "1", "decimal"]);
    expect(text()).toBe("1.111,");
    await press(key, ["0"]);
    expect(text()).toBe("1.111,0");
    await press(key, ["0"]);
    expect(text()).toBe("1.111,00");
  });

  test("puts the separator before a currency written after the number", async () => {
    const { text } = await mount(
      <Numpad.Root aria-label="A" locale="de-DE" defaultValue="12.">
        <Numpad.Display format={{ style: "currency", currency: "EUR" }} />
      </Numpad.Root>,
    );
    expect(text()).toBe("12, €");
  });

  test("shows a code as typed, and a placeholder of your own", async () => {
    const { text, screen } = await mount(
      <Numpad.Root aria-label="A" allowLeadingZeros defaultValue="0012">
        <Numpad.Display />
      </Numpad.Root>,
    );
    expect(text()).toBe("0012");
    await screen.rerender(
      <Numpad.Root aria-label="A" allowLeadingZeros value="">
        <Numpad.Display placeholder="Code" />
      </Numpad.Root>,
    );
    expect(text()).toBe("Code");
  });

  test("masked: dots for the digits and the empty slots, read as a count, never the digits", async () => {
    const { screen, key, display } = await mount(
      <Numpad.Root aria-label="PIN" maxLength={4} allowLeadingZeros>
        <Numpad.Display mask />
        <Numpad.Keys />
      </Numpad.Root>,
    );
    await press(key, ["7", "3"]);
    const dots = screen.container.querySelectorAll("[data-slot=numpad-dot]");
    expect(dots).toHaveLength(4);
    expect(screen.container.querySelectorAll("[data-slot=numpad-dot][data-filled]")).toHaveLength(
      2,
    );
    expect(display().textContent).toBe("2 of 4 digits");
    expect(display().outerHTML).not.toContain("73");
    await expect.element(screen.getByRole("status")).toHaveTextContent("2 of 4 digits");
  });

  test("masked without maxLength counts, with a label of your own", async () => {
    const { display } = await mount(
      <Numpad.Root
        aria-label="PIN"
        defaultValue="123"
        labels={{ count: (count) => `${count} angka` }}
      >
        <Numpad.Display mask />
      </Numpad.Root>,
    );
    expect(display().querySelectorAll("[data-slot=numpad-dot]")).toHaveLength(3);
    expect(display().textContent).toBe("3 angka");
  });
});

describe("Numpad's labels", () => {
  test("labels name the default keys, and a part's aria-label beats them", async () => {
    const labels = { clear: "Hapus semua", backspace: "Hapus", decimal: "Koma" };
    const { key, screen } = await mount(<Numpad.Root aria-label="A" labels={labels} />);
    expect(key("clear").getAttribute("aria-label")).toBe("Hapus semua");
    expect(key("backspace").getAttribute("aria-label")).toBe("Hapus");
    await screen.rerender(
      <Numpad.Root aria-label="A" labels={labels}>
        <Numpad.Keys>
          <Numpad.Decimal />
          <Numpad.Clear aria-label="Kosongkan" />
        </Numpad.Keys>
      </Numpad.Root>,
    );
    expect(key("decimal").getAttribute("aria-label")).toBe("Koma");
    expect(key("clear").getAttribute("aria-label")).toBe("Kosongkan");
  });
});

describe("Numpad's keyboard", () => {
  async function pad(props: Partial<Numpad.Root.Props> = {}, decimal = false) {
    return mount(
      <>
        <Numpad.Root aria-label="A" {...props}>
          <Numpad.Display />
          {decimal ? (
            <Numpad.Keys>
              <Numpad.Key value="1" />
              <Numpad.Decimal />
              <Numpad.Key value="5" />
              <Numpad.Backspace />
            </Numpad.Keys>
          ) : (
            <Numpad.Keys />
          )}
        </Numpad.Root>
        <button type="button">after</button>
      </>,
    );
  }

  test("is one tab stop, and the arrows, Home, and End move through the grid", async () => {
    const { key, keys } = await pad();
    await expect.poll(() => keys().filter((k) => k.tabIndex === 0)).toHaveLength(1);
    await userEvent.tab();
    expect(document.activeElement).toBe(key("1"));
    const go = async (stroke: string, to: string) => {
      await userEvent.keyboard(`{${stroke}}`);
      expect((document.activeElement as HTMLElement).dataset.key, stroke).toBe(to);
    };
    await go("ArrowRight", "2");
    await go("ArrowDown", "5");
    await go("ArrowDown", "8");
    await go("ArrowDown", "0");
    await go("ArrowDown", "0");
    await go("ArrowLeft", "clear");
    await go("ArrowLeft", "clear");
    await go("ArrowUp", "7");
    await go("End", "backspace");
    await go("Home", "1");
    await go("ArrowRight", "2");
    // The key left is the tab stop on the way back.
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("after");
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(key("2"));
    expect(keys().filter((k) => k.tabIndex === 0)).toEqual([key("2")]);
  });

  test("follows the columns drawn, and left is left in a right-to-left page", async () => {
    root.dir = "rtl";
    onTestFinished(() => {
      root.dir = "";
    });
    const { key } = await mount(
      <Numpad.Root aria-label="A">
        <Numpad.Keys style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
          <Numpad.Key value="1" />
          <Numpad.Key value="2" />
          <Numpad.Key value="3" />
          <Numpad.Key value="4" />
        </Numpad.Keys>
      </Numpad.Root>,
    );
    expect(key("1").getBoundingClientRect().x).toBeLessThan(key("2").getBoundingClientRect().x);
    key("1").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(key("2"));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(key("4"));
  });

  test("a key that spans rows is reached by the arrows from either row", async () => {
    const { key } = await mount(
      <Numpad.Root aria-label="A">
        <Numpad.Keys style={{ gridTemplateColumns: "repeat(2, 80px)" }}>
          <Numpad.Key value="1" />
          <Numpad.Backspace style={{ gridArea: "1 / 2 / 3 / 3" }} />
          <Numpad.Key value="4" />
        </Numpad.Keys>
      </Numpad.Root>,
    );
    key("1").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(key("backspace"));
    await userEvent.keyboard("{ArrowLeft}");
    expect((document.activeElement as HTMLElement).dataset.key).toMatch(/^[14]$/);
    key("4").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(key("backspace"));
  });

  test("types digits, Backspace, Delete, and Escape from anywhere inside", async () => {
    const { key, text } = await pad();
    key("5").focus();
    await userEvent.keyboard("1203");
    expect(text()).toBe("1,203");
    await userEvent.keyboard("{Backspace}");
    expect(text()).toBe("120");
    await userEvent.keyboard("{Delete}");
    expect(text()).toBe("0");
    await userEvent.keyboard("7{Escape}");
    expect(text()).toBe("0");
  });

  test("the separator types only when there is a Decimal key", async () => {
    const without = await pad();
    without.key("1").focus();
    await userEvent.keyboard("1,.");
    expect(without.text()).toBe("1");
    await without.screen.unmount();
    const { key, text } = await pad({}, true);
    key("1").focus();
    await userEvent.keyboard("1,5");
    expect(text()).toBe("1.5");
    await userEvent.keyboard("{Delete}1.");
    expect(text()).toBe("1.");
  });

  test("the on-screen key is held while the physical one is down", async () => {
    const { key } = await pad();
    key("1").focus();
    await userEvent.keyboard("{8>}");
    expect(key("8").hasAttribute("data-held")).toBe(true);
    await userEvent.keyboard("{/8}");
    expect(key("8").hasAttribute("data-held")).toBe(false);
    await userEvent.keyboard("{Backspace>}");
    expect(key("backspace").hasAttribute("data-held")).toBe(true);
    window.dispatchEvent(new Event("blur"));
    expect(key("backspace").hasAttribute("data-held")).toBe(false);
    await userEvent.keyboard("{/Backspace}");
  });

  test("leaves modified keys, fields, and an empty value's Escape alone", async () => {
    const onKeyDown = vi.fn();
    const change = vi.fn();
    const { screen, key } = await mount(
      // biome-ignore lint/a11y/noStaticElementInteractions: it only counts what reaches it
      <div onKeyDown={onKeyDown}>
        <Numpad.Root aria-label="A" onValueChange={change}>
          <input aria-label="Note" />
          <Numpad.Keys />
        </Numpad.Root>
      </div>,
    );
    await userEvent.fill(screen.getByRole("textbox"), "12");
    await userEvent.keyboard("3{Backspace}");
    expect(change).not.toHaveBeenCalled();
    key("1").focus();
    await userEvent.keyboard("{Control>}5{/Control}");
    expect(change).not.toHaveBeenCalled();
    onKeyDown.mockClear();
    await userEvent.keyboard("{Escape}");
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("4");
    onKeyDown.mockClear();
    await userEvent.keyboard("{Escape}");
    expect(onKeyDown).not.toHaveBeenCalled();
  });

  test("actionsRef types for a page-wide listener, once for a key from inside", async () => {
    const actions: Ref<Numpad.Root.Actions> = createRef();
    const change = vi.fn();
    const listen = (event: KeyboardEvent) => actions.current?.keyDown(event);
    window.addEventListener("keydown", listen);
    onTestFinished(() => window.removeEventListener("keydown", listen));
    const { key, text } = await mount(
      <Numpad.Root aria-label="A" actionsRef={actions} onValueChange={change}>
        <Numpad.Display />
        <Numpad.Keys />
      </Numpad.Root>,
    );
    await userEvent.keyboard("4{2>}");
    expect(key("2").hasAttribute("data-held")).toBe(true);
    await userEvent.keyboard("{/2}");
    expect(text()).toBe("42");
    key("1").focus();
    await userEvent.keyboard("7");
    expect(text()).toBe("427");
    expect(change).toHaveBeenCalledTimes(3);
  });
});

describe("Numpad in a form", () => {
  test("the value submits under its name, and not while disabled", async () => {
    const submit = vi.fn();
    const form = (disabled: boolean) => (
      <Form
        onSubmit={(event) => {
          event.preventDefault();
          submit(Object.fromEntries(new FormData(event.currentTarget)));
        }}
      >
        <Numpad.Root aria-label="A" name="cash" disabled={disabled} defaultValue="15" />
        <button type="submit">Pay</button>
      </Form>
    );
    const { screen, key } = await mount(form(false));
    await press(key, ["0"]);
    await userEvent.click(screen.getByRole("button", { name: "Pay" }));
    expect(submit).toHaveBeenLastCalledWith({ cash: "150" });
    await screen.rerender(form(true));
    await userEvent.click(screen.getByRole("button", { name: "Pay" }));
    expect(submit).toHaveBeenLastCalledWith({});
  });
});

describe("Numpad's look and cost", () => {
  const full = (
    <Numpad.Root aria-label="Cash" defaultValue="1500" name="cash">
      <Numpad.Display />
      <Numpad.Keys />
    </Numpad.Root>
  );

  for (const theme of ["light", "dark"] as const) {
    test(`has no axe violations and its text reads, in the ${theme} theme`, async () => {
      root.dataset.theme = theme;
      await commands.setColorScheme(theme);
      onTestFinished(async () => {
        delete root.dataset.theme;
        await commands.setColorScheme("light");
      });
      const { screen, key } = await mount(
        <>
          {full}
          <Numpad.Root aria-label="PIN" maxLength={4} defaultValue="12">
            <Numpad.Display mask />
            <Numpad.Keys />
          </Numpad.Root>
          <Numpad.Root aria-label="Empty">
            <Numpad.Display />
          </Numpad.Root>
        </>,
      );
      await settle();
      expect((await axeReport(screen.container)).violations).toEqual([]);
      // Clear sits on the page; its muted text must still read.
      const page = composite(resolvedColor("var(--ow-bg)"));
      const muted = composite(getComputedStyle(key("clear")).color);
      expect(contrast(muted, page)).toBeGreaterThanOrEqual(4.5);
    });
  }

  test("nothing runs at rest, masked, invalid from the start, or after typing", async () => {
    const { key } = await mount(
      <>
        {full}
        <Numpad.Root aria-label="PIN" invalid maxLength={4}>
          <Numpad.Display mask />
        </Numpad.Root>
      </>,
    );
    key("1").focus();
    await userEvent.keyboard("25");
    await settle();
    const idle = await measureIdle(500);
    expect(idle).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("turns critical and shakes once when it becomes invalid, or blinks", async () => {
    const pad = (invalid: boolean) => (
      <Numpad.Root aria-label="PIN" invalid={invalid} maxLength={4}>
        <Numpad.Display mask />
      </Numpad.Root>
    );
    const { screen, display } = await mount(pad(false));
    await screen.rerender(pad(true));
    await expect.poll(() => getComputedStyle(display()).animationName).toBe("ow-numpad-shake");
    await commands.setReducedMotion("reduce");
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await expect.poll(() => getComputedStyle(display()).animationName).toBe("ow-numpad-blink");
  });

  test("in forced colors a filled dot and an empty one still differ", async () => {
    await commands.setForcedColors("active");
    onTestFinished(() => commands.setForcedColors("none"));
    const { screen } = await mount(
      <Numpad.Root aria-label="PIN" maxLength={2} defaultValue="1">
        <Numpad.Display mask />
      </Numpad.Root>,
    );
    const [filled, empty] = [...screen.container.querySelectorAll("[data-slot=numpad-dot]")].map(
      (dot) => getComputedStyle(dot as Element),
    );
    expect(filled?.borderTopWidth).not.toBe(empty?.borderTopWidth);
    expect(filled?.borderTopStyle).toBe("solid");
  });

  test("renders on the server without warnings, amounts and all", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    onTestFinished(() => {
      warn.mockRestore();
      error.mockRestore();
    });
    const html = renderToString(
      <Numpad.Root aria-label="Cash" name="cash" defaultValue="1500" locale="id-ID">
        <Numpad.Display format={{ style: "currency", currency: "IDR" }} />
        <Numpad.Keys />
      </Numpad.Root>,
    );
    expect(html).toContain('type="hidden"');
    expect(html).toContain("1.500");
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });
});
