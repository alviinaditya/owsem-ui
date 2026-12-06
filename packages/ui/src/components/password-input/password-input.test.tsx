import { createRef, useState } from "react";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Field } from "../field/index";
import {
  meetsPasswordRules,
  PasswordInput,
  type PasswordInputProps,
  PasswordRequirements,
  PasswordStrength,
  passwordRules,
} from "./index";

const root = document.documentElement;

async function mount(props: Partial<PasswordInputProps> = {}) {
  const screen = await render(
    <div style={{ inlineSize: 320 }}>
      <PasswordInput aria-label="Password" {...props} />
      <p>Away</p>
    </div>,
  );
  const wrap = screen.container.querySelector<HTMLElement>(".ow-password-input");
  const input = screen.container.querySelector<HTMLInputElement>("input");
  const toggle = screen.container.querySelector<HTMLButtonElement>("button");
  if (!wrap || !input || !toggle) throw new Error("not mounted");
  return { screen, wrap, input, toggle };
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
const INVALID = "color-mix(in oklab, var(--ow-critical) 14%, transparent)";

const box = (el: Element) => el.getBoundingClientRect();

describe("Password Input", () => {
  test("is an Input of type password with a ghost IconButton named Show password", async () => {
    const { wrap, input, toggle } = await mount();
    expect(wrap.dataset.slot).toBe("password-input");
    expect(wrap.className).toBe("ow-password-input ow-password-input--md");
    expect(input.type).toBe("password");
    expect(input.className).toBe("ow-input ow-input--md ow-password-input__input");
    expect(input.spellcheck).toBe(false);
    expect(input.getAttribute("autocapitalize")).toBe("off");
    expect(toggle.className).toContain("ow-button ow-button--ghost");
    expect(toggle.className).toContain("ow-password-input__toggle");
    expect(toggle.type).toBe("button");
    expect(toggle.getAttribute("aria-label")).toBe("Show password");
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(box(wrap).width).toBe(320);
  });

  test("the toggle shows the password as text and hides it again, with aria-pressed", async () => {
    const onRevealedChange = vi.fn();
    const { input, toggle } = await mount({ defaultValue: "hunter2", onRevealedChange });
    await userEvent.click(toggle);
    expect(input.type).toBe("text");
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(onRevealedChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(toggle);
    expect(input.type).toBe("password");
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(onRevealedChange).toHaveBeenLastCalledWith(false);
    expect(input.value).toBe("hunter2");
  });

  test("a press on the toggle keeps the focus and the caret in the input", async () => {
    const { input, toggle } = await mount({ defaultValue: "abcdef" });
    await userEvent.click(input);
    input.setSelectionRange(2, 4);
    await userEvent.click(toggle);
    expect(document.activeElement).toBe(input);
    expect(input.type).toBe("text");
    expect([input.selectionStart, input.selectionEnd]).toEqual([2, 4]);
    input.setSelectionRange(3, 3);
    await userEvent.click(toggle);
    expect(document.activeElement).toBe(input);
    expect([input.selectionStart, input.selectionEnd]).toEqual([3, 3]);
    await userEvent.keyboard("X");
    expect(input.value).toBe("abcXdef");
  });

  test("from the keyboard, the toggle keeps its own focus", async () => {
    const { input, toggle } = await mount({ defaultValue: "abc" });
    input.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(toggle);
    await userEvent.keyboard("{Enter}");
    expect(input.type).toBe("text");
    expect(document.activeElement).toBe(toggle);
  });

  test("controlled by revealed, labels translate the toggle's name", async () => {
    function Controlled() {
      const [shown, setShown] = useState(true);
      return (
        <PasswordInput
          aria-label="Sandi"
          revealed={shown}
          onRevealedChange={setShown}
          labels={{ show: "Tampilkan sandi" }}
        />
      );
    }
    const screen = await render(<Controlled />);
    const input = screen.container.querySelector("input") as HTMLInputElement;
    const toggle = screen.getByRole("button", { name: "Tampilkan sandi" });
    expect(input.type).toBe("text");
    await toggle.click();
    expect(input.type).toBe("password");
  });

  test("ref, className, style, and native props reach the input; style's variables reach the root", async () => {
    const ref = createRef<HTMLInputElement>();
    const { wrap, input } = await mount({
      ref,
      className: "mine",
      style: { "--py": "1em", color: "red" } as never,
      name: "pw",
      autoComplete: "new-password",
    });
    expect(ref.current).toBe(input);
    expect(input.classList.contains("mine")).toBe(true);
    expect(input.name).toBe("pw");
    expect(input.autocomplete).toBe("new-password");
    expect(input.style.color).toBe("red");
    expect(wrap.style.getPropertyValue("--py")).toBe("1em");
    expect(wrap.style.color).toBe("");
  });

  test("the toggle is a square inset 4px from the field's end, and the text stops before it", async () => {
    const screen = await render(
      <div style={{ inlineSize: 320 }}>
        {(["sm", "md", "lg"] as const).map((size) => (
          <PasswordInput key={size} size={size} aria-label={size} />
        ))}
      </div>,
    );
    const inputs = [...screen.container.querySelectorAll("input")];
    const toggles = [...screen.container.querySelectorAll("button")];
    [32, 40, 48].forEach((field, i) => {
      const input = inputs[i] as HTMLInputElement;
      const toggle = toggles[i] as HTMLButtonElement;
      const a = box(input);
      const b = box(toggle);
      expect(a.height).toBeCloseTo(field, 1);
      expect(b.height).toBeCloseTo(field - 8, 1);
      expect(b.width).toBeCloseTo(field - 8, 1);
      expect(b.top - a.top).toBeCloseTo(4, 1);
      expect(a.right - b.right).toBeCloseTo(4, 1);
      expect(Number.parseFloat(getComputedStyle(input).paddingRight)).toBeCloseTo(field - 4, 1);
      expect(getComputedStyle(toggle).borderTopLeftRadius).toBe("12px");
    });
  });

  test("right to left, the toggle sits at the left end", async () => {
    const screen = await render(
      <div dir="rtl" style={{ inlineSize: 320 }}>
        <PasswordInput aria-label="Password" />
      </div>,
    );
    const input = screen.container.querySelector("input") as HTMLInputElement;
    const toggle = screen.container.querySelector("button") as HTMLButtonElement;
    expect(box(toggle).left - box(input).left).toBeCloseTo(4, 1);
    expect(Number.parseFloat(getComputedStyle(input).paddingLeft)).toBeCloseTo(36, 1);
  });

  test("the field keeps its hover tint while the pointer is on the toggle, but not when invalid", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const { screen, input, toggle } = await mount();
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      await userEvent.hover(screen.getByText("Away"));
      expect(getComputedStyle(input).backgroundColor).toBe(resolveColor(REST));
      expect(getComputedStyle(toggle).color).toBe(resolveColor("var(--ow-muted)"));
      await userEvent.hover(toggle);
      expect(getComputedStyle(input).backgroundColor).toBe(resolveColor(HOVER));
      expect(getComputedStyle(toggle).color).toBe(resolveColor("var(--ow-fg)"));
    }
    const bad = await mount({ "aria-invalid": "true" });
    await userEvent.hover(bad.toggle);
    expect(getComputedStyle(bad.input).backgroundColor).toBe(resolveColor(INVALID));
  });

  test("disabled disables the toggle too; read-only keeps it", async () => {
    const off = await mount({ disabled: true });
    expect(off.toggle.disabled).toBe(true);
    const read = await mount({ readOnly: true, defaultValue: "abc" });
    expect(read.toggle.disabled).toBe(false);
    await userEvent.click(read.toggle);
    expect(read.input.type).toBe("text");
  });

  test("a disabled Field disables the toggle too", async () => {
    const screen = await render(
      <Field.Root disabled>
        <Field.Label>Password</Field.Label>
        <PasswordInput />
      </Field.Root>,
    );
    const input = screen.container.querySelector("input") as HTMLInputElement;
    const toggle = screen.container.querySelector("button") as HTMLButtonElement;
    expect(input.disabled).toBe(true);
    expect(toggle.disabled).toBe(true);
  });

  test("revealPending shows the spinner and ignores presses", async () => {
    const onRevealedChange = vi.fn();
    const { toggle, input } = await mount({ revealPending: true, onRevealedChange });
    expect(toggle.getAttribute("aria-busy")).toBe("true");
    expect(toggle.querySelector(".ow-button__spinner")).not.toBeNull();
    await userEvent.click(toggle, { force: true });
    expect(onRevealedChange).not.toHaveBeenCalled();
    expect(input.type).toBe("password");
  });

  test("the toggle does not submit its form", async () => {
    const onSubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
    const screen = await render(
      <form onSubmit={(event) => onSubmit(event.nativeEvent as SubmitEvent)}>
        <PasswordInput aria-label="Password" />
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("in a Field, the label names the input and invalid tints it", async () => {
    const screen = await render(
      <Field.Root invalid>
        <Field.Label>Password</Field.Label>
        <PasswordInput />
        <Field.Error match>Too short.</Field.Error>
      </Field.Root>,
    );
    const input = screen.container.querySelector("input") as HTMLInputElement;
    await userEvent.click(screen.getByText("Password"));
    expect(document.activeElement).toBe(input);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(getComputedStyle(input).backgroundColor).toBe(resolveColor(INVALID));
  });

  test("has no axe violations in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <PasswordInput aria-label="Password" defaultValue="secret" />
        <PasswordInput aria-label="New password" size="sm" defaultRevealed />
        <PasswordStrength strength={2} />
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });

  test("runs no rAF and no animations when idle", async () => {
    await mount({ defaultValue: "abc" });
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

describe("Password Strength", () => {
  const meterOf = (el: Element) => el.querySelector('[role="meter"]') as HTMLElement;

  test("fills a fifth per level with its tone, names the level, and says it in a status", async () => {
    const screen = await render(<PasswordStrength strength={1} />);
    const strength = screen.container.querySelector(".ow-password-input__strength") as HTMLElement;
    const meter = meterOf(strength);
    expect(strength.dataset.slot).toBe("password-strength");
    expect(strength.dataset.level).toBe("weak");
    expect(meter.className).toContain("ow-meter--critical");
    expect(meter.className).toContain("ow-meter--sm");
    expect(meter.getAttribute("aria-valuenow")).toBe("2");
    expect(meter.getAttribute("aria-valuemax")).toBe("5");
    expect(meter.getAttribute("aria-valuetext")).toBe("Weak");
    expect(screen.getByRole("meter", { name: "Password strength" }).element()).toBe(meter);
    expect(strength.querySelector(".ow-meter__value")?.textContent).toBe("Weak");
    expect(screen.getByRole("status").element().textContent).toBe("Weak");
  });

  test("levels by number or name: critical, warning, good", async () => {
    const tones = ["critical", "critical", "warning", "good", "good"];
    const all = await render(
      <div>
        {([0, 1, 2, 3, 4] as const).map((score) => (
          <PasswordStrength key={score} strength={score} />
        ))}
      </div>,
    );
    const meters = [...all.container.querySelectorAll('[role="meter"]')];
    expect(meters.map((meter) => meter.getAttribute("data-tone"))).toEqual(tones);
    const screen = await render(<PasswordStrength strength="fair" />);
    expect(meterOf(screen.container).getAttribute("aria-valuetext")).toBe("Fair");
    expect(meterOf(screen.container).getAttribute("aria-valuenow")).toBe("3");
  });

  test("null is an empty bar with no level", async () => {
    const screen = await render(<PasswordStrength strength={null} />);
    const meter = meterOf(screen.container);
    expect(meter.getAttribute("aria-valuenow")).toBe("0");
    expect(meter.hasAttribute("aria-valuetext")).toBe(false);
    expect(screen.getByRole("status").element().textContent).toBe("");
  });

  test("labels translate the name and the levels", async () => {
    const screen = await render(
      <PasswordStrength strength={4} labels={{ name: "Kekuatan sandi", strong: "Kuat" }} />,
    );
    const meter = screen.getByRole("meter", { name: "Kekuatan sandi" }).element();
    expect(meter.getAttribute("aria-valuetext")).toBe("Kuat");
  });
});

describe("passwordRules", () => {
  const ids = (value: string) =>
    passwordRules()
      .filter((rule) => rule.test(value))
      .map((rule) => rule.id);

  test("five rules with English labels, in order", () => {
    const rules = passwordRules();
    expect(rules.map((rule) => rule.id)).toEqual([
      "min-length",
      "uppercase",
      "lowercase",
      "number",
      "symbol",
    ]);
    expect(rules.map((rule) => rule.label)).toEqual([
      "At least 8 characters",
      "Contains an uppercase letter",
      "Contains a lowercase letter",
      "At least 1 number",
      "At least 1 symbol",
    ]);
  });

  test("each rule checks its own kind of character", () => {
    expect(ids("")).toEqual([]);
    expect(ids("abcdefgh")).toEqual(["min-length", "lowercase"]);
    expect(ids("A")).toEqual(["uppercase"]);
    expect(ids("7")).toEqual(["number"]);
    expect(ids("!")).toEqual(["symbol"]);
    expect(ids("a b")).toEqual(["lowercase"]);
    expect(ids("Abcdefg1!")).toEqual(["min-length", "uppercase", "lowercase", "number", "symbol"]);
  });

  test("letters and numbers are Unicode's, and length counts what the person sees", () => {
    expect(ids("É")).toEqual(["uppercase"]);
    expect(ids("ß")).toEqual(["lowercase"]);
    expect(ids("٣")).toEqual(["number"]);
    expect(ids("😀😀😀😀😀😀😀")).toEqual(["symbol"]);
    expect(ids("😀😀😀😀😀😀😀😀")).toEqual(["min-length", "symbol"]);
  });

  test("minLength and labels, the length's as a function of it", () => {
    const rules = passwordRules({
      minLength: 12,
      labels: { minLength: (min) => `Minimal ${min} karakter`, symbol: "Minimal 1 simbol" },
    });
    expect(rules[0]?.label).toBe("Minimal 12 karakter");
    expect(rules[0]?.test("Abcdefghij1!")).toBe(true);
    expect(rules[0]?.test("Abcdefghij1")).toBe(false);
    expect(rules[4]?.label).toBe("Minimal 1 simbol");
    expect(rules[1]?.label).toBe("Contains an uppercase letter");
  });

  test("meetsPasswordRules is true only when every rule passes", () => {
    const rules = passwordRules();
    expect(meetsPasswordRules("Abcdefg1!", rules)).toBe(true);
    expect(meetsPasswordRules("Abcdefg1", rules)).toBe(false);
    expect(meetsPasswordRules("", [])).toBe(true);
  });
});

describe("Password Requirements", () => {
  function Typed({ invalid, initial = "" }: { invalid?: boolean; initial?: string }) {
    const [value, setValue] = useState(initial);
    return (
      <div style={{ inlineSize: 320 }}>
        <PasswordInput aria-label="Password" value={value} onValueChange={setValue} />
        <PasswordRequirements value={value} requirements={passwordRules()} invalid={invalid} />
      </div>
    );
  }

  async function typed(props: { invalid?: boolean; initial?: string } = {}) {
    const screen = await render(<Typed {...props} />);
    const input = screen.container.querySelector("input") as HTMLInputElement;
    const rows = [
      ...screen.container.querySelectorAll<HTMLElement>(".ow-password-input__requirement"),
    ];
    const status = screen.container.querySelector(
      ".ow-password-input__requirements [role=status]",
    ) as HTMLElement;
    const flags = () =>
      rows.map((row) =>
        row.hasAttribute("data-met") ? "met" : row.hasAttribute("data-invalid") ? "bad" : "-",
      );
    return { screen, input, rows, status, flags };
  }

  test("a named list of rules, each with an icon, its words, and its state for screen readers", async () => {
    const { screen, rows, status } = await typed();
    const root = screen.container.querySelector(".ow-password-input__requirements") as HTMLElement;
    expect(root.dataset.slot).toBe("password-requirements");
    const list = screen.getByRole("list", { name: "Password requirements" }).element();
    expect(list.className).toBe("ow-password-input__requirement-list");
    expect(rows).toHaveLength(5);
    const row = rows[0] as HTMLElement;
    expect(row.className).toBe("ow-password-input__requirement");
    expect(
      row.querySelector(".ow-password-input__requirement-icon")?.getAttribute("aria-hidden"),
    ).toBe("true");
    expect(row.querySelectorAll("svg")).toHaveLength(2);
    expect(row.querySelector(".ow-password-input__requirement-label")?.textContent).toBe(
      "At least 8 characters",
    );
    expect(row.textContent).toBe("At least 8 characters, not met");
    expect(screen.getByRole("listitem").nth(0).element()).toBe(row);
    expect(status.textContent).toBe("");
  });

  test("typing checks each rule as it is met, and the status says only the rules that change", async () => {
    const { input, rows, status, flags } = await typed();
    await userEvent.click(input);
    await userEvent.keyboard("a");
    expect(flags()).toEqual(["-", "-", "met", "-", "-"]);
    expect(status.textContent).toBe("Contains a lowercase letter, met");
    await userEvent.keyboard("b");
    expect(status.textContent).toBe("Contains a lowercase letter, met");
    await userEvent.keyboard("C");
    expect(status.textContent).toBe("Contains an uppercase letter, met");
    await userEvent.keyboard("defg1");
    // The eighth character is a number: two rules change at once, said together.
    expect(status.textContent).toBe("At least 8 characters, met. At least 1 number, met");
    await userEvent.keyboard("!");
    expect(flags()).toEqual(["met", "met", "met", "met", "met"]);
    expect(status.textContent).toBe("At least 1 symbol, met");
    expect(rows[3]?.textContent).toBe("At least 1 number, met");
    await userEvent.keyboard("{Backspace}");
    expect(status.textContent).toBe("At least 1 symbol, not met");
    await userEvent.keyboard("{Backspace}");
    expect(flags()).toEqual(["-", "met", "met", "-", "-"]);
    expect(status.textContent).toBe("At least 8 characters, not met. At least 1 number, not met");
    // A paste that meets them all says each rule that changed.
    await userEvent.fill(input, "Abcdefg1!");
    expect(status.textContent).toBe(
      "At least 8 characters, met. At least 1 number, met. At least 1 symbol, met",
    );
  });

  test("an empty password keeps every rule neutral, even invalid, and clearing says nothing", async () => {
    const { input, status, flags } = await typed({ invalid: true, initial: "ab" });
    expect(flags()).toEqual(["bad", "bad", "met", "bad", "bad"]);
    expect(status.textContent).toBe("");
    await userEvent.clear(input);
    expect(flags()).toEqual(["-", "-", "-", "-", "-"]);
    expect(status.textContent).toBe("");
  });

  test("a rule that passes on an empty password is still neutral until there is one", async () => {
    const rules = [{ id: "no-space", label: "No spaces", test: (v: string) => !v.includes(" ") }];
    const screen = await render(<PasswordRequirements value="" requirements={rules} />);
    expect(screen.container.querySelector("li")?.hasAttribute("data-met")).toBe(false);
  });

  test("colors: muted, good toward the text color once met, critical while invalid", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const { rows } = await typed({ invalid: true, initial: "abc" });
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      const [length, , lower] = rows as [HTMLElement, HTMLElement, HTMLElement];
      expect(getComputedStyle(lower).color).toBe(
        resolveColor("color-mix(in oklab, var(--ow-good) 70%, var(--ow-fg))"),
      );
      expect(getComputedStyle(length).color).toBe(resolveColor("var(--ow-critical)"));
      const check = lower.querySelector(".ow-password-input__requirement-check") as Element;
      expect(getComputedStyle(check).color).toBe(resolveColor("var(--ow-good)"));
    }
    const calm = await render(<PasswordRequirements value="abc" requirements={passwordRules()} />);
    const row = calm.container.querySelector("li") as HTMLElement;
    expect(getComputedStyle(row).color).toBe(resolveColor("var(--ow-muted)"));
  });

  test("the circle and the check cross-fade, from 0.95 at least, on the ease-out curve", async () => {
    const { input, rows } = await typed();
    const row = rows[2] as HTMLElement;
    const circle = row.querySelector(".ow-password-input__requirement-circle") as SVGElement;
    const check = row.querySelector(".ow-password-input__requirement-check") as SVGElement;
    expect(getComputedStyle(check).opacity).toBe("0");
    expect(Number(getComputedStyle(check).scale)).toBeGreaterThanOrEqual(0.95);
    expect(getComputedStyle(check).willChange).toBe("scale");
    expect(getComputedStyle(check).transitionProperty).toBe("opacity, scale");
    expect(getComputedStyle(check).transitionTimingFunction).toContain("cubic-bezier");
    await userEvent.fill(input, "a");
    await settle();
    expect(getComputedStyle(check).opacity).toBe("1");
    expect(getComputedStyle(circle).opacity).toBe("0");
    expect(box(row.querySelector(".ow-password-input__requirement-icon") as Element).width).toBe(
      15,
    );
  });

  test("labels translate the list's name and the state words", async () => {
    const screen = await render(
      <PasswordRequirements
        value="a"
        requirements={passwordRules({ labels: { lowercase: "Mengandung huruf kecil" } })}
        labels={{ name: "Syarat kata sandi", met: "terpenuhi", unmet: "belum terpenuhi" }}
      />,
    );
    screen.getByRole("list", { name: "Syarat kata sandi" });
    expect(screen.container.querySelectorAll("li")[2]?.textContent).toBe(
      "Mengandung huruf kecil, terpenuhi",
    );
    expect(screen.container.querySelectorAll("li")[1]?.textContent).toBe(
      "Contains an uppercase letter, belum terpenuhi",
    );
  });

  test("className and native props reach the root", async () => {
    const screen = await render(
      <PasswordRequirements id="rules" className="mine" value="" requirements={passwordRules()} />,
    );
    const el = screen.container.querySelector(".ow-password-input__requirements") as HTMLElement;
    expect(el.id).toBe("rules");
    expect(el.classList.contains("mine")).toBe(true);
  });

  test("has no axe violations in light and dark, met, unmet, and invalid", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <PasswordRequirements value="" requirements={passwordRules()} />
        <PasswordRequirements value="abc1" requirements={passwordRules()} />
        <PasswordRequirements value="abc1" invalid requirements={passwordRules()} />
      </main>,
    );
    await settle();
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });

  test("runs no rAF and no animations when idle", async () => {
    const { input } = await typed();
    await userEvent.fill(input, "Abc");
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

test("every part has its data-slot", async () => {
  const screen = await render(
    <>
      <PasswordInput aria-label="P" />
      <PasswordStrength strength={3} />
      <PasswordRequirements value="a" requirements={passwordRules().slice(0, 1)} />
    </>,
  );
  const slots = [...screen.container.querySelectorAll("[data-slot]")].map((el) =>
    el.getAttribute("data-slot"),
  );
  expect(slots).toEqual([
    "password-input",
    "input",
    "password-input-toggle",
    "button-ripple",
    "button-icon",
    "icon-morph",
    "icon-morph-item",
    "password-strength",
    "meter",
    "meter-label",
    "meter-value",
    "meter-track",
    "meter-indicator",
    "password-strength-status",
    "password-requirements",
    "password-requirement",
    "password-requirements-status",
  ]);
});
