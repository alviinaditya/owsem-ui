import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { Alert as CssAlert } from "../src/components/alert/index";
import {
  type AlertSize,
  type AlertTone,
  alertSlots,
  alertVariants,
} from "../src/tailwind/alert/alert-variants";
import { Alert as TwAlert } from "../src/tailwind/alert/index";
import { cn } from "../src/tailwind/lib/cn";
import { type Case, classNames, expectStyles, PROPS, setMedia, tailwindParity } from "./parity";

// Alert in Tailwind CSS v4 (src/tailwind/alert) against alert.css.

const SIZES: AlertSize[] = ["sm", "md"];
const TONES: AlertTone[] = ["neutral", "accent", "good", "warning", "critical"];
const OVERRIDES = "rounded-none bg-red-500 p-2 text-lg";

const tw = tailwindParity(
  classNames(
    ...Object.values(alertSlots),
    ...SIZES.flatMap((size) => TONES.map((tone) => alertVariants({ size, tone }))),
    OVERRIDES,
  ),
);

// What an alert draws that PROPS leaves out: where each part sits in the grid, and the wrap.
const props = [
  ...PROPS,
  "gridTemplateColumns",
  "gridColumnEnd",
  "gridRowEnd",
  "overflowWrap",
  "flexWrap",
  "printColorAdjust",
];

type Kit = typeof CssAlert;
const make = (name: string, ui: (Alert: Kit) => ReactElement): Case => ({
  name,
  css: ui(CssAlert),
  tw: ui(TwAlert),
});

const full = (Alert: Kit, tone: AlertTone, size: AlertSize) => (
  <Alert.Root tone={tone} size={size}>
    <Alert.Icon />
    <Alert.Title>Deploy failed</Alert.Title>
    <Alert.Description>
      <p>The build stopped at step 3.</p>
      <p>Logs are kept for a week.</p>
    </Alert.Description>
    <Alert.Actions>
      <button type="button">Retry</button>
      <a href="#logs">Logs</a>
    </Alert.Actions>
  </Alert.Root>
);

const cases: Case[] = [
  ...SIZES.flatMap((size) =>
    TONES.map((tone) => make(`${tone} ${size}`, (Alert) => full(Alert, tone, size))),
  ),
  make("default", (Alert) => (
    <Alert.Root>
      <Alert.Icon />
      <Alert.Title>Heads up</Alert.Title>
    </Alert.Root>
  )),
  make("a message without a title", (Alert) => (
    <Alert.Root tone="warning" size="sm">
      <Alert.Icon />
      <Alert.Description>Over the RAM that is left.</Alert.Description>
    </Alert.Root>
  )),
  make("no icon", (Alert) => (
    <Alert.Root tone="accent">
      <Alert.Title>Invite your team</Alert.Title>
      <Alert.Description>Add members from Settings.</Alert.Description>
    </Alert.Root>
  )),
  make("an icon of its own", (Alert) => (
    <Alert.Root tone="good">
      <Alert.Icon>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="6" />
        </svg>
      </Alert.Icon>
      <Alert.Title>Saved</Alert.Title>
    </Alert.Root>
  )),
  make("in a larger font", (Alert) => (
    <div style={{ fontSize: 24 }}>
      <Alert.Root tone="critical">
        <Alert.Icon />
        <Alert.Title>Failed</Alert.Title>
      </Alert.Root>
    </div>
  )),
];

describe("Alert in Tailwind CSS v4 against alert.css", () => {
  test("every tone and size matches in the light theme", async () => {
    await tw.parity(cases, { props });
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark", props });
  });

  test("and in a right-to-left page, where the icon is at the right", async () => {
    await tw.parity(cases, { dir: "rtl", props });
  });

  test("forced colors match: the edge shows, the icon is the text color", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, { props });
  });

  test("more contrast brings the edge back", async () => {
    await setMedia("more-contrast");
    await tw.parity(cases, { props });
  });

  test("reduced motion matches", async () => {
    await setMedia("reduced-motion");
    await tw.parity(cases, { props });
  });

  test("transitions are the same: there are none", async () => {
    await tw.motion(cases);
  });
});

describe("className on Alert in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    tw.load();
    const screen = await render(
      <TwAlert.Root className={OVERRIDES}>
        <TwAlert.Title>A</TwAlert.Title>
      </TwAlert.Root>,
    );
    const alert = screen.container.querySelector("[data-slot=alert]");
    if (!alert) throw new Error("not rendered");
    expectStyles(alert, {
      borderTopLeftRadius: "0px",
      backgroundColor: "oklch(0.637 0.237 25.331)",
      paddingTop: "8px",
      fontSize: "18px",
    });
  });

  test("alertVariants() output merges with a className, the user's last", () => {
    const merged = cn(alertVariants({ size: "sm", tone: "critical" }), "rounded-none p-2 text-lg");
    expect(merged).toContain("rounded-none");
    expect(merged).toContain("p-2");
    expect(merged).toContain("text-lg");
    expect(merged).not.toContain("rounded-(--ow-radius)");
    expect(merged).not.toContain("p-[12px]");
    expect(merged).not.toContain("text-[0.8125rem]");
  });
});
