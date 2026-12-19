import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { EmptyState as CssEmptyState } from "../src/components/empty-state/index";
import {
  type EmptyStateSize,
  type EmptyStateTone,
  emptyStateSlots,
  emptyStateVariants,
} from "../src/tailwind/empty-state/empty-state-variants";
import { EmptyState as TwEmptyState } from "../src/tailwind/empty-state/index";
import { cn } from "../src/tailwind/lib/cn";
import { type Case, classNames, expectStyles, setMedia, tailwindParity } from "./parity";

// Empty State in Tailwind CSS v4 (src/tailwind/empty-state) against empty-state.css.

const SIZES: EmptyStateSize[] = ["sm", "md", "lg"];
const TONES: EmptyStateTone[] = ["default", "critical"];
const OVERRIDES = "rounded-none bg-red-500 py-2 px-2 text-start text-red-500";
const PART_OVERRIDES = "size-4 mb-0 rounded-none bg-red-500 text-lg font-bold mt-0";

const tw = tailwindParity(
  classNames(
    ...Object.values(emptyStateSlots),
    ...SIZES.flatMap((size) => TONES.map((tone) => emptyStateVariants({ size, tone }))),
    OVERRIDES,
    PART_OVERRIDES,
  ),
);

type Kit = typeof CssEmptyState;
const make = (name: string, ui: (EmptyState: Kit) => ReactElement): Case => ({
  name,
  css: ui(CssEmptyState),
  tw: ui(TwEmptyState),
});

// Lucide "inbox".
const Inbox = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);

const cases: Case[] = [
  ...SIZES.flatMap((size) =>
    TONES.map((tone) =>
      make(`${tone} ${size}`, (EmptyState) => (
        <EmptyState.Root size={size} tone={tone}>
          <EmptyState.Icon>
            <Inbox />
          </EmptyState.Icon>
          <EmptyState.Title>No apps yet</EmptyState.Title>
          <EmptyState.Description>
            Install one from the catalog and it shows up here, with its domains and logs.
          </EmptyState.Description>
          <EmptyState.Actions>
            <button type="button">Open catalog</button>
            <a href="#docs">Read the docs</a>
          </EmptyState.Actions>
        </EmptyState.Root>
      )),
    ),
  ),
  ...SIZES.map((size) =>
    make(`a title alone, ${size}`, (EmptyState) => (
      <EmptyState.Root size={size}>
        <EmptyState.Title>No history yet</EmptyState.Title>
      </EmptyState.Root>
    )),
  ),
  make("a small one with an icon and an action, no description", (EmptyState) => (
    <EmptyState.Root size="sm">
      <EmptyState.Icon>
        <Inbox />
      </EmptyState.Icon>
      <EmptyState.Title>No matches</EmptyState.Title>
      <EmptyState.Actions>
        <button type="button">Reset filters</button>
      </EmptyState.Actions>
    </EmptyState.Root>
  )),
  make("a title rendered as h1", (EmptyState) => (
    <EmptyState.Root size="lg">
      {/* biome-ignore lint/a11y/useHeadingContent: the Title fills it */}
      <EmptyState.Title render={<h1 />}>Page not found</EmptyState.Title>
    </EmptyState.Root>
  )),
  make("an icon tile without an svg", (EmptyState) => (
    <EmptyState.Root>
      <EmptyState.Icon>?</EmptyState.Icon>
    </EmptyState.Root>
  )),
];

describe("Empty State in Tailwind CSS v4 against empty-state.css", () => {
  test("every size, tone, and set of parts matches in the light theme", async () => {
    await tw.parity(cases);
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark" });
  });

  test("and in a right-to-left page", async () => {
    await tw.parity(cases, { dir: "rtl" });
  });

  test("and in forced colors, where the transparent outline keeps the area", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases);
  });

  test("and with reduced motion and more contrast", async () => {
    await setMedia("reduced-motion");
    await setMedia("more-contrast");
    await tw.parity(cases);
  });

  test("more contrast draws the edge in the edge color", async () => {
    await setMedia("more-contrast");
    const screen = await render(
      <CssEmptyState.Root>
        <CssEmptyState.Title>Nothing here</CssEmptyState.Title>
      </CssEmptyState.Root>,
    );
    const root = screen.container.querySelector("[data-slot=empty-state]");
    if (!root) throw new Error("not rendered");
    expect(getComputedStyle(root).outlineColor).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("has no transitions or animations", async () => {
    await tw.motion(cases);
  });
});

describe("className on Empty State in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's, on the root and the parts", async () => {
    tw.load();
    const screen = await render(
      <TwEmptyState.Root className={OVERRIDES}>
        <TwEmptyState.Icon className={PART_OVERRIDES}>
          <Inbox />
        </TwEmptyState.Icon>
        <TwEmptyState.Title className={PART_OVERRIDES}>Title</TwEmptyState.Title>
        <TwEmptyState.Description className={PART_OVERRIDES}>Description</TwEmptyState.Description>
      </TwEmptyState.Root>,
    );
    const slot = (name: string) => {
      const el = screen.container.querySelector(`[data-slot=${name}]`);
      if (!el) throw new Error(`no ${name}`);
      return el;
    };
    const red = "oklch(0.637 0.237 25.331)";
    expectStyles(slot("empty-state"), {
      borderTopLeftRadius: "0px",
      backgroundColor: red,
      paddingTop: "8px",
      paddingLeft: "8px",
      color: red,
    });
    expect(getComputedStyle(slot("empty-state")).textAlign).toBe("start");
    expectStyles(slot("empty-state-icon"), {
      width: "16px",
      marginBottom: "0px",
      borderTopLeftRadius: "0px",
      backgroundColor: red,
    });
    expectStyles(slot("empty-state-title"), { fontSize: "18px", fontWeight: "700" });
    expectStyles(slot("empty-state-description"), { marginTop: "0px", fontSize: "18px" });
  });

  test("a merged class string drops what the user replaces", () => {
    const merged = cn(emptyStateVariants({ tone: "critical" }), "bg-red-500");
    expect(merged).toContain("bg-red-500");
    expect(merged).not.toContain("bg-(color:--_tint)");
    expect(merged).toContain("[--_icon-fg:var(--ow-critical)]");
    expect(merged).not.toContain("[--_icon-fg:var(--_muted)]");
  });
});
