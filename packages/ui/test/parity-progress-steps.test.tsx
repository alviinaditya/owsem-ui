import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { ProgressSteps as CssProgressSteps } from "../src/components/progress-steps/index";
import { ProgressSteps as TwProgressSteps } from "../src/tailwind/progress-steps/index";
import {
  type ProgressStepStatus,
  progressStepsSlots,
} from "../src/tailwind/progress-steps/progress-steps-variants";
import {
  type Accepted,
  type Case,
  classNames,
  expectStyles,
  PROPS,
  PSEUDO,
  setMedia,
  tailwindParity,
} from "./parity";

// Progress Steps in Tailwind CSS v4 (src/tailwind/progress-steps) against progress-steps.css.

const STATUSES: ProgressStepStatus[] = ["pending", "active", "done", "failed", "skipped"];
const OVERRIDES = "text-lg pb-8 bg-red-500";

const SPIN: Accepted = {
  what: /^animationName$/,
  reason:
    "The arc's keyframes are ow-progress-steps-spin in progress-steps.css and ow-spin in tailwind.css.",
};

const tw = tailwindParity(classNames(...Object.values(progressStepsSlots), OVERRIDES), [SPIN]);

// What the steps draw that PROPS leaves out: where each part sits in the grid or, side by side,
// the row, the clip of the words for screen readers, the list, and the hairline's border.
const props = [
  ...PROPS,
  "flexBasis",
  "order",
  "textAlign",
  "overflowWrap",
  "gridTemplateColumns",
  "gridColumnEnd",
  "gridRowStart",
  "gridRowEnd",
  "listStyleType",
  "clipPath",
  "printColorAdjust",
  "animationName",
];
const pseudo = [
  ...PSEUDO,
  "borderLeftWidth",
  "borderRightWidth",
  "borderLeftStyle",
  "borderRightStyle",
  "borderLeftColor",
  "borderRightColor",
  "borderTopStyle",
  "borderTopColor",
  "borderTopWidth",
];

type Kit = typeof CssProgressSteps;
const make = (name: string, ui: (Steps: Kit) => ReactElement): Case => ({
  name,
  css: ui(CssProgressSteps),
  tw: ui(TwProgressSteps),
});

const steps = (
  Steps: Kit,
  statuses: ProgressStepStatus[],
  status = false,
  orientation: "vertical" | "horizontal" = "vertical",
) => (
  <Steps.Root
    aria-label="Install"
    orientation={orientation}
    style={orientation === "horizontal" ? { inlineSize: 600 } : undefined}
  >
    {statuses.map((one, index) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: the steps are fixed
      <Steps.Item key={index} status={one}>
        <Steps.Marker />
        <Steps.Label>Step {index + 1}</Steps.Label>
        {status ? <Steps.Status /> : null}
        <Steps.Description>Note {index + 1}</Steps.Description>
      </Steps.Item>
    ))}
  </Steps.Root>
);

const cases: Case[] = [
  make("every status", (Steps) => steps(Steps, STATUSES)),
  make("with the status words", (Steps) => steps(Steps, STATUSES, true)),
  make("a label alone", (Steps) => (
    <Steps.Root>
      <Steps.Item status="done">
        <Steps.Marker />
        <Steps.Label>Done</Steps.Label>
      </Steps.Item>
      <Steps.Item status="active">
        <Steps.Marker />
        <Steps.Label>A long label that wraps onto a second line in a narrow list</Steps.Label>
      </Steps.Item>
    </Steps.Root>
  )),
  make("in a larger font", (Steps) => (
    <div style={{ fontSize: 24 }}>{steps(Steps, ["done", "failed"])}</div>
  )),
  make("side by side", (Steps) => steps(Steps, STATUSES, false, "horizontal")),
  make("side by side, with the status words", (Steps) =>
    steps(Steps, ["done", "active", "pending"], true, "horizontal"),
  ),
  make("side by side, a long label that wraps", (Steps) => (
    <Steps.Root orientation="horizontal" style={{ inlineSize: 300 }}>
      <Steps.Item status="done">
        <Steps.Marker />
        <Steps.Label>Provisioningtheserverandeverythingelse</Steps.Label>
      </Steps.Item>
      <Steps.Item status="active">
        <Steps.Marker />
        <Steps.Label>A long label that wraps within its step</Steps.Label>
        <Steps.Status />
      </Steps.Item>
      <Steps.Item>
        <Steps.Marker />
        <Steps.Label>Deploy</Steps.Label>
      </Steps.Item>
    </Steps.Root>
  )),
];

describe("Progress Steps in Tailwind CSS v4 against progress-steps.css", () => {
  test("every status matches in the light theme", async () => {
    await tw.parity(cases, { props, pseudo });
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark", props, pseudo });
  });

  test("and in a right-to-left page, where the marker and the hairline are mirrored", async () => {
    await tw.parity(cases, { dir: "rtl", props, pseudo });
  });

  test("forced colors match: the hairline and the glyph's edge stay", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, { props, pseudo });
  });

  test("more contrast matches", async () => {
    await setMedia("more-contrast");
    await tw.parity(cases, { props, pseudo });
  });

  test("reduced motion matches: no scale, no turn", async () => {
    await setMedia("reduced-motion");
    await tw.parity(cases, { props, pseudo });
  });

  test("transitions and the turning arc are the same", async () => {
    await tw.motion(cases);
  });

  test("and under reduced motion", async () => {
    await setMedia("reduced-motion");
    await tw.motion(cases);
  });
});

describe("className on Progress Steps in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    tw.load();
    const screen = await render(
      <TwProgressSteps.Root className="text-lg">
        <TwProgressSteps.Item className="pb-8 bg-red-500">
          <TwProgressSteps.Label>A</TwProgressSteps.Label>
        </TwProgressSteps.Item>
        <TwProgressSteps.Item>
          <TwProgressSteps.Label>B</TwProgressSteps.Label>
        </TwProgressSteps.Item>
      </TwProgressSteps.Root>,
    );
    const list = screen.container.querySelector("[data-slot=progress-steps]");
    const item = screen.container.querySelector("[data-slot=progress-steps-item]");
    if (!list || !item) throw new Error("not rendered");
    expectStyles(list, { fontSize: "18px" });
    expectStyles(item, {
      paddingBottom: "32px",
      backgroundColor: "oklch(0.637 0.237 25.331)",
    });
    expect(item.className).not.toContain("pb-[16px]");
  });
});
