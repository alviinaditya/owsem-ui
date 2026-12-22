import { describe, expect, onTestFinished, test } from "vitest";
import { render } from "vitest-browser-react";
import { Numpad } from "./index";

const root = document.documentElement;

const keyIn = (container: Element) => (name: string) =>
  container.querySelector(`[data-key="${name}"]`) as HTMLButtonElement;
const boxOf = (el: Element) => el.getBoundingClientRect();

describe("Numpad geometry", () => {
  test("the keys are 48, 56, and 64px tall, and fill three equal columns", async () => {
    for (const [size, height] of [
      ["sm", 48],
      ["md", 56],
      ["lg", 64],
    ] as const) {
      const screen = await render(
        <div style={{ width: 300 }}>
          <Numpad.Root aria-label={size} size={size} />
        </div>,
      );
      const key = keyIn(screen.container);
      for (const name of ["1", "0", "clear", "backspace"]) {
        expect(boxOf(key(name)).height, `${size} ${name}`).toBe(height);
      }
      expect(boxOf(key("1")).width).toBeCloseTo(boxOf(key("2")).width, 0);
      expect(boxOf(key("backspace")).right - boxOf(key("clear")).left).toBeCloseTo(
        boxOf(screen.container.querySelector("[data-slot=numpad]") as Element).width,
        0,
      );
      expect(key("1").dataset.size).toBe(size);
      await screen.unmount();
    }
  });

  test("Backspace's icon sits in the middle of its key, not on the text's baseline", async () => {
    const screen = await render(<Numpad.Root aria-label="A" />);
    const key = keyIn(screen.container)("backspace");
    const icon = boxOf(key.querySelector("svg") as Element);
    const box = boxOf(key);
    expect(icon.top + icon.height / 2).toBeCloseTo(box.top + box.height / 2, 0);
  });

  // The arrows that reach it are in numpad.test.tsx: Firefox may not pass keys to the test's frame.
  test("a key can span rows", async () => {
    const screen = await render(
      <Numpad.Root aria-label="A">
        <Numpad.Keys style={{ gridTemplateColumns: "repeat(2, 80px)" }}>
          <Numpad.Key value="1" />
          <Numpad.Backspace style={{ gridArea: "1 / 2 / 3 / 3" }} />
          <Numpad.Key value="4" />
        </Numpad.Keys>
      </Numpad.Root>,
    );
    const key = keyIn(screen.container);
    expect(boxOf(key("backspace")).height).toBeGreaterThan(112);
  });

  test("a right-to-left page keeps 1 on the left, and the total at the end edge", async () => {
    root.dir = "rtl";
    onTestFinished(() => {
      root.dir = "";
    });
    const screen = await render(
      <Numpad.Root aria-label="A" defaultValue="1500">
        <Numpad.Display />
        <Numpad.Keys />
      </Numpad.Root>,
    );
    const key = keyIn(screen.container);
    expect(boxOf(key("1")).x).toBeLessThan(boxOf(key("3")).x);
    expect(boxOf(key("clear")).x).toBeLessThan(boxOf(key("backspace")).x);
    const value = screen.container.querySelector("[data-slot=numpad-value]") as Element;
    const display = screen.container.querySelector("[data-slot=numpad-display]") as Element;
    expect(boxOf(value).left - boxOf(display).left).toBeLessThan(8);
    expect(value.textContent).toBe("1,500");
  });

  test("a total too long for the line wraps instead of being cut", async () => {
    const screen = await render(
      <div style={{ width: 200 }}>
        <Numpad.Root aria-label="A" defaultValue="999999999999999">
          <Numpad.Display />
        </Numpad.Root>
      </div>,
    );
    const display = screen.container.querySelector("[data-slot=numpad-display]") as HTMLElement;
    expect(display.scrollWidth).toBeLessThanOrEqual(display.clientWidth);
  });
});
