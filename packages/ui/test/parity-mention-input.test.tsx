import { type ReactElement, useState } from "react";
import { describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { MentionInput as CssMention } from "../src/components/mention-input/index";
import { buttonSlots, buttonVariants } from "../src/tailwind/button/button-variants";
import { cn } from "../src/tailwind/lib/cn";
import { glideSlots } from "../src/tailwind/lib/glide/glide-variants";
import { MentionInput as TwMention } from "../src/tailwind/mention-input/index";
import {
  type MentionInputSize,
  mentionInputPopupVariants,
  mentionInputSlots,
  mentionInputVariants,
} from "../src/tailwind/mention-input/mention-input-variants";
import {
  BUTTON_RIPPLE,
  type Case,
  classNames,
  frame,
  measure,
  PROPS,
  setMedia,
  tailwindParity,
} from "./parity";

// Mention Input in Tailwind CSS v4 (src/tailwind/mention-input) against mention-input.css. The
// popup is portalled into its side, so its parts are measured with the rest.

const SIZES: MentionInputSize[] = ["sm", "md", "lg"];
const OVERRIDES = "rounded-none bg-red-500 text-red-500 text-sm gap-0 p-1 cursor-default";
const PEOPLE = [
  { id: "u1", name: "Rani Putri" },
  { id: "u2", name: "Dimas Ardi" },
];
const VALUE = "Ask @[Rani Putri](u1) about it, please.\nThen ship.";

const candidates = classNames(
  ...Object.values(mentionInputSlots),
  ...SIZES.flatMap((size) => [mentionInputVariants({ size }), mentionInputPopupVariants({ size })]),
  glideSlots.root,
  // Submit is a Button.
  ...Object.values(buttonSlots),
  buttonVariants({ size: "sm" }),
  OVERRIDES,
);
const tw = tailwindParity(candidates, [
  BUTTON_RIPPLE,
  {
    what: /^transform$/,
    part: / glide$/,
    reason: "Glide's highlight is measured from each side's own box, to a few millionths.",
  },
]);
const twMotion = tailwindParity(candidates, [
  { what: /^box /, reason: "A transition or a shake in progress is measured part way." },
]);

// What these parts draw that PROPS leaves out.
const props = [
  ...PROPS,
  "textAlign",
  "overflowWrap",
  "maxWidth",
  "maxHeight",
  "clipPath",
  "forcedColorAdjust",
  "scrollbarWidth",
  "boxDecorationBreak",
  "webkitTextFillColor",
  "animationName",
  "animationDuration",
  "animationTimingFunction",
  "transitionProperty",
  "transitionDuration",
  "transitionTimingFunction",
];

type Mention = typeof CssMention;

const make = (name: string, ui: (M: Mention) => ReactElement): Case => ({
  name,
  css: ui(CssMention),
  tw: ui(TwMention),
});

const footer = (M: Mention) => (
  <M.Field>
    <M.Textarea />
    <M.Footer>
      <M.Trigger />
      <M.Submit />
    </M.Footer>
  </M.Field>
);

const cases: Case[] = [
  ...SIZES.flatMap((size) => [
    make(`${size} filled`, (M) => (
      <M.Root size={size} aria-label="C" items={PEOPLE} defaultValue={VALUE}>
        {footer(M)}
      </M.Root>
    )),
    make(`${size} empty`, (M) => (
      <M.Root size={size} aria-label="C" items={PEOPLE} placeholder="Leave a comment" />
    )),
  ]),
  make("disabled", (M) => (
    <M.Root aria-label="C" items={PEOPLE} disabled defaultValue={VALUE}>
      {footer(M)}
    </M.Root>
  )),
  make("read only", (M) => <M.Root aria-label="C" items={PEOPLE} readOnly defaultValue={VALUE} />),
  make("invalid", (M) => (
    <M.Root aria-label="C" items={PEOPLE} aria-invalid defaultValue={VALUE} />
  )),
  make("text", (M) => <M.Text value={VALUE} />),
  make("Submit outside a Footer", (M) => (
    <M.Root aria-label="C" items={PEOPLE} defaultValue={VALUE}>
      <M.Field />
      <div style={{ display: "flex" }}>
        <M.Submit />
      </div>
    </M.Root>
  )),
  make("a user's class", (M) => (
    <M.Root aria-label="C" items={PEOPLE} className={OVERRIDES} defaultValue={VALUE}>
      <M.Field className={OVERRIDES} />
    </M.Root>
  )),
];

function Open({ M, size, query }: { M: Mention; size: MentionInputSize; query: string }) {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setHost} style={{ position: "relative", blockSize: 260 }} data-query={query}>
      <M.Root size={size} aria-label="C" items={PEOPLE}>
        <M.Field />
        <M.Popup container={host} />
      </M.Root>
    </div>
  );
}

/** Opens the list on one side, measures it, and closes it again. */
async function opened(side: Element) {
  const area = side.querySelector("textarea") as HTMLTextAreaElement;
  const query = side.querySelector("[data-query]")?.getAttribute("data-query") ?? "";
  area.focus();
  await userEvent.keyboard(`@${query}`);
  await expect.poll(() => side.querySelector("[data-slot=mention-input-popup]")).not.toBeNull();
  const popup = side.querySelector("[data-slot=mention-input-popup]") as Element;
  // A stalled frame must not fail it.
  await expect
    .poll(() => popup.hasAttribute("data-starting-style"), { timeout: 10_000 })
    .toBe(false);
  await frame();
  await frame();
  return measure(side, props);
}

describe("Mention Input in Tailwind CSS v4 against mention-input.css", () => {
  test("every size, state, and part matches in the light theme", async () => {
    await tw.parity(cases, { props });
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { props, theme: "dark" });
  });

  test("and in a right-to-left page", async () => {
    await tw.parity(cases, { props, dir: "rtl" });
  });

  test("hover deepens the tint, and a button takes its fill", { timeout: 60_000 }, async () => {
    for (const name of ["md filled", "invalid", "disabled", "read only"]) {
      await tw.states(cases, name, "hover", { props, target: "[data-slot=mention-input-field]" });
    }
    await tw.states(cases, "md filled", "hover", {
      props,
      target: "[data-slot=mention-input-trigger]",
    });
  });

  test("keyboard focus rings the field and the button", { timeout: 60_000 }, async () => {
    for (const name of ["md filled", "invalid", "sm empty"]) {
      await tw.states(cases, name, "focus", {
        props,
        target: "[data-slot=mention-input-textarea]",
      });
    }
    await tw.states(cases, "md filled", "focus", {
      props,
      target: "[data-slot=mention-input-trigger]",
    });
  });

  test("the open list matches, and its Empty row", { timeout: 60_000 }, async () => {
    for (const size of SIZES) {
      for (const query of ["", "zz"]) {
        for (const theme of ["light", "dark"] as const) {
          const both = [make("open", (M) => <Open M={M} size={size} query={query} />)];
          const screen = await tw.mount(both, { theme });
          const [css, tail] = [...screen.container.querySelectorAll("[data-side]")];
          const a = await opened(css as Element);
          await userEvent.keyboard("{Escape}");
          await expect.poll(() => css?.querySelector("[data-slot=mention-input-popup]")).toBeNull();
          const b = await opened(tail as Element);
          await userEvent.keyboard("{Escape}");
          tw.expectParts(`open ${size} ${query} ${theme}`, a, b);
          await (screen as unknown as { unmount: () => Promise<void> }).unmount();
        }
      }
    }
  });

  test("forced colors match", { timeout: 60_000 }, async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, { props });
    await tw.states(cases, "md filled", "focus", {
      props,
      target: "[data-slot=mention-input-textarea]",
    });
  });

  test("more contrast brings the edges back", async () => {
    await setMedia("more-contrast");
    await tw.parity(cases, { props });
  });

  test("reduced motion matches", async () => {
    await setMedia("reduced-motion");
    await tw.parity(cases, { props });
  });

  test("transitions and animations are the same", async () => {
    await twMotion.motion(cases);
    await setMedia("reduced-motion");
    await twMotion.motion(cases);
  });
});

describe("className on Mention Input in Tailwind CSS v4", () => {
  test("a className wins over the variants", () => {
    const merged = cn(mentionInputVariants({ size: "sm" }), "text-lg w-auto");
    expect(merged).not.toContain("text-[0.8125rem]");
    expect(merged).not.toContain("w-full");
  });
});
