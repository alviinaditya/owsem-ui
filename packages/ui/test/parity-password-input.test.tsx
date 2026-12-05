import { describe, test } from "vitest";
import { render } from "vitest-browser-react";
import {
  PasswordInput as CssPasswordInput,
  PasswordRequirements as CssPasswordRequirements,
  PasswordStrength as CssPasswordStrength,
} from "../src/components/password-input/password-input";
import { passwordRules } from "../src/components/password-input/password-rules";
import { buttonSlots, buttonVariants } from "../src/tailwind/button/button-variants";
import { iconMorphSlots } from "../src/tailwind/icon-morph/icon-morph-variants";
import {
  type InputSize,
  inputSlots,
  inputVariants,
  inputWrapperVariants,
} from "../src/tailwind/input/input-variants";
import { meterSlots, meterVariants } from "../src/tailwind/meter/meter-variants";
import {
  PasswordInput as TwPasswordInput,
  PasswordRequirements as TwPasswordRequirements,
  PasswordStrength as TwPasswordStrength,
} from "../src/tailwind/password-input/password-input";
import {
  passwordInputSlots,
  passwordInputVariants,
} from "../src/tailwind/password-input/password-input-variants";
import {
  BUTTON_RIPPLE,
  type Case,
  classNames,
  expectStyles,
  INPUT_RESIZE,
  PROPS,
  setMedia,
  tailwindParity,
} from "./parity";

// Password Input in Tailwind CSS v4 (src/tailwind/password-input) against password-input.css. It
// draws the Tailwind Input, IconButton, Icon Morph, and Meter.

const SIZES: InputSize[] = ["sm", "md", "lg"];
const OVERRIDES = "pe-2 bg-red-500 rounded-none";

const tw = tailwindParity(
  classNames(
    ...Object.values(passwordInputSlots),
    ...SIZES.map((size) => passwordInputVariants({ size })),
    ...Object.values(inputSlots),
    ...SIZES.flatMap((size) => [inputVariants({ size }), inputWrapperVariants({ size })]),
    ...Object.values(buttonSlots),
    ...SIZES.map((size) => buttonVariants({ variant: "ghost", size })),
    ...Object.values(iconMorphSlots),
    ...Object.values(meterSlots),
    ...SIZES.map((size) => meterVariants({ size })),
    ...(["accent", "good", "warning", "critical"] as const).map((tone) => meterVariants({ tone })),
    OVERRIDES,
  ),
  [
    INPUT_RESIZE,
    BUTTON_RIPPLE,
    {
      what: /^(top|right|bottom|left)$/,
      part: /button-ripple/,
      within: 0.02,
      reason:
        "The ripple is set from the pointer's fractional position, and layout rounds its edges to 1/64 px (0.0156), so a side can differ by that much.",
    },
    {
      what: /^animationName$/,
      part: /svg/,
      reason:
        "The spinner's keyframes are ow-button-spin in button.css and ow-spin in tailwind.css.",
    },
  ],
);

// What the toggle's icons, the strength's fill, and the requirements' list draw that PROPS leaves out.
const props = [
  ...PROPS,
  "translate",
  "fill",
  "stroke",
  "strokeWidth",
  "gridTemplateColumns",
  "listStyleType",
  "gridRowEnd",
  "gridColumnEnd",
];

const Lock = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect width="18" height="11" x="3" y="11" rx="2" />
  </svg>
);

type InputProps = Partial<Parameters<typeof CssPasswordInput>[0]>;
const make = (name: string, more: InputProps = {}): Case => ({
  name,
  css: <CssPasswordInput aria-label="Password" {...more} />,
  tw: <TwPasswordInput aria-label="Password" {...more} />,
});

type StrengthProps = Parameters<typeof CssPasswordStrength>[0];
const strength = (name: string, more: StrengthProps): Case => ({
  name,
  css: <CssPasswordStrength {...more} />,
  tw: <TwPasswordStrength {...more} />,
});

type RequirementsProps = Omit<Parameters<typeof CssPasswordRequirements>[0], "requirements">;
const requirements = (name: string, more: RequirementsProps): Case => ({
  name,
  css: <CssPasswordRequirements requirements={passwordRules()} {...more} />,
  tw: <TwPasswordRequirements requirements={passwordRules()} {...more} />,
});

const cases: Case[] = [
  ...SIZES.flatMap((size) => [
    make(`${size} empty`, { size }),
    make(`${size} value`, { size, defaultValue: "hunter2" }),
    make(`${size} revealed`, { size, defaultValue: "hunter2", defaultRevealed: true }),
  ]),
  make("placeholder", { placeholder: "At least 12 characters" }),
  make("start icon", { startIcon: <Lock />, defaultValue: "hunter2" }),
  make("invalid", { "aria-invalid": "true", defaultValue: "abc" }),
  make("disabled", { disabled: true, defaultValue: "abc" }),
  make("read-only", { readOnly: true, defaultValue: "abc" }),
  make("pending", { revealPending: true, defaultValue: "abc" }),
  make("size from an outer part", { "data-size": "lg" }),
  make("in a larger font", { style: { fontSize: 20 } }),
  strength("no password", { strength: null }),
  strength("very weak", { strength: 0 }),
  strength("weak", { strength: 1 }),
  strength("fair", { strength: "fair" }),
  strength("good", { strength: 3 }),
  strength("strong", { strength: 4 }),
  strength("medium meter", { strength: 2, size: "md" }),
  strength("large meter", { strength: 4, size: "lg" }),
  {
    name: "strength with something after it",
    css: (
      <div>
        <CssPasswordStrength strength={2} />
        <p>After</p>
      </div>
    ),
    tw: (
      <div>
        <TwPasswordStrength strength={2} />
        <p>After</p>
      </div>
    ),
  },
  requirements("requirements empty", { value: "" }),
  requirements("requirements partly met", { value: "abc1" }),
  requirements("requirements all met", { value: "Abcdefg1!" }),
  requirements("requirements invalid", { value: "abc1", invalid: true }),
  requirements("requirements empty and invalid", { value: "", invalid: true }),
];

describe("Password Input in Tailwind CSS v4 against password-input.css", () => {
  test("every size, state, and strength matches in the light theme", async () => {
    await tw.parity(cases, { props });
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark", props });
  });

  test("and in a right-to-left page, where the toggle sits at the left", async () => {
    await tw.parity(cases, { dir: "rtl", props });
  });

  test("the field's tint deepens with the pointer on the field or on the toggle", {
    timeout: 60_000,
  }, async () => {
    for (const name of ["md value", "invalid", "disabled", "read-only"]) {
      await tw.states(cases, name, "hover", { target: "input", props });
      await tw.states(cases, name, "hover", { target: "button", props });
    }
  });

  test("keyboard focus draws the ring on the field and on the toggle", {
    timeout: 60_000,
  }, async () => {
    for (const name of ["md value", "sm revealed", "invalid"]) {
      await tw.states(cases, name, "focus", { target: "input", props });
      await tw.states(cases, name, "focus", { target: "button", props });
    }
  });

  test("a held toggle matches", { timeout: 60_000 }, async () => {
    await tw.states(cases, "md value", "held", { target: "button", props });
  });

  test("forced colors match", { timeout: 60_000 }, async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, { props });
    await tw.states(cases, "md value", "focus", { target: "button", props });
  });

  test("more contrast brings the field's edge back", async () => {
    await setMedia("more-contrast");
    await tw.parity(cases, { props });
  });

  test("reduced motion matches", async () => {
    await setMedia("reduced-motion");
    await tw.parity(cases, { props });
  });

  test("transitions and animations are the same: name, duration, easing", async () => {
    await tw.motion(cases);
  });
});

describe("className on Password Input in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's on the input", async () => {
    tw.load();
    const screen = await render(<TwPasswordInput aria-label="Password" className={OVERRIDES} />);
    const input = screen.container.querySelector("input");
    if (!input) throw new Error("not rendered");
    expectStyles(input, {
      paddingRight: "8px",
      backgroundColor: "oklch(0.637 0.237 25.331)",
      borderTopLeftRadius: "0px",
    });
  });
});
