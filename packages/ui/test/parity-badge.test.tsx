import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { Badge as CssBadge } from "../src/components/badge/badge";
import { Badge as TwBadge } from "../src/tailwind/badge/badge";
import {
  type BadgeSize,
  type BadgeTone,
  badgeVariants,
} from "../src/tailwind/badge/badge-variants";
import { cn } from "../src/tailwind/lib/cn";
import { statusDotVariants } from "../src/tailwind/status-dot/status-dot-variants";
import { type Case, classNames, expectStyles, PSEUDO, setMedia, tailwindParity } from "./parity";

// Badge in Tailwind CSS v4 (src/tailwind/badge) against badge.css, with the Status Dot it draws.

const SIZES: BadgeSize[] = ["sm", "md", "lg"];
const TONES: BadgeTone[] = ["neutral", "accent", "good", "warning", "critical"];
const OVERRIDES =
  "rounded-none bg-red-500 text-red-500 px-8 min-h-0 text-lg gap-0 font-bold outline-red-500 outline-2 whitespace-normal";

const tw = tailwindParity(
  classNames(
    ...SIZES.flatMap((size) => TONES.map((tone) => badgeVariants({ size, tone }))),
    ...(["sm", "md"] as const).flatMap((size) =>
      TONES.flatMap((tone) => [false, true].map((ping) => statusDotVariants({ size, tone, ping }))),
    ),
    OVERRIDES,
  ),
);

// The dot's wave fades on ::before, besides what PSEUDO compares.
const pseudo = [...PSEUDO, "opacity", "willChange"];

type Kit = typeof CssBadge;
const make = (name: string, ui: (Badge: Kit) => ReactElement): Case => ({
  name,
  css: ui(CssBadge),
  tw: ui(TwBadge),
});

/** Lucide's check, with the size attributes an icon library sets. */
const Check = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const cases: Case[] = [
  ...SIZES.map((size) => make(size, (Badge) => <Badge size={size}>Draft</Badge>)),
  ...TONES.map((tone) => make(tone, (Badge) => <Badge tone={tone}>Status</Badge>)),
  make("default", (Badge) => <Badge>Default</Badge>),
  ...SIZES.map((size) =>
    make(`${size} with an icon`, (Badge) => (
      <Badge size={size} tone="good">
        <Check />
        Installed
      </Badge>
    )),
  ),
  ...SIZES.map((size) =>
    make(`${size} with a dot`, (Badge) => (
      <Badge size={size} tone="warning" dot>
        Degraded
      </Badge>
    )),
  ),
  make("with a live dot", (Badge) => (
    <Badge tone="critical" dot="ping">
      Incident
    </Badge>
  )),
  make("a link", (Badge) => (
    <Badge render={<a href="#primary" />} tone="accent">
      Primary
    </Badge>
  )),
  make("a button", (Badge) => (
    <Badge render={<button type="button" />} tone="neutral">
      Filter
    </Badge>
  )),
  make("in a sentence", (Badge) => (
    <p style={{ fontSize: 20 }}>
      The domain is <Badge tone="good">active</Badge> now.
    </p>
  )),
  make("in a flex row", (Badge) => (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span>example.com</span>
      <Badge tone="accent">Primary</Badge>
      <Badge>Custom</Badge>
    </div>
  )),
  make("long text", (Badge) => (
    <div style={{ inlineSize: 80 }}>
      <Badge>A rather long label</Badge>
    </div>
  )),
  make("empty", (Badge) => <Badge />),
];

const link = { target: "a", pseudo };

describe("Badge in Tailwind CSS v4 against badge.css", () => {
  test("every size, tone, icon, and dot matches in the light theme", async () => {
    await tw.parity(cases, { pseudo });
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark", pseudo });
  });

  test("and in a right-to-left page", async () => {
    await tw.parity(cases, { dir: "rtl", pseudo });
  });

  test("keyboard focus on a link draws the ring", async () => {
    await tw.states(cases, "a link", "focus", link);
  });

  test("forced colors match: the outline is the edge, the ring is Highlight", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, { pseudo });
    await tw.states(cases, "a link", "focus", link);
  });

  test("and with reduced motion and more contrast", async () => {
    await setMedia("reduced-motion");
    await setMedia("more-contrast");
    await tw.parity(cases, { pseudo });
  });

  test("more contrast draws the edge in the edge color", async () => {
    await setMedia("more-contrast");
    const screen = await render(<CssBadge>New</CssBadge>);
    const badge = screen.container.querySelector("[data-slot=badge]");
    if (!badge) throw new Error("not rendered");
    expect(getComputedStyle(badge).outlineColor).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("transitions and animations are the same", async () => {
    await tw.motion(cases);
  });
});

describe("className on Badge in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    tw.load();
    const screen = await render(
      <TwBadge tone="good" className={OVERRIDES}>
        Active
      </TwBadge>,
    );
    const badge = screen.container.querySelector("[data-slot=badge]");
    if (!badge) throw new Error("not rendered");
    expectStyles(badge, {
      borderTopLeftRadius: "0px",
      backgroundColor: "oklch(0.637 0.237 25.331)",
      color: "oklch(0.637 0.237 25.331)",
      paddingLeft: "32px",
      minHeight: "0px",
      fontSize: "18px",
      columnGap: "0px",
      fontWeight: "700",
      outlineColor: "oklch(0.637 0.237 25.331)",
      outlineWidth: "2px",
      whiteSpace: "normal",
    });
  });

  test("badgeVariants() output merges with a className, the user's last", () => {
    const merged = cn(badgeVariants({ size: "sm", tone: "good" }), "rounded-none px-4 text-lg");
    expect(merged).toContain("rounded-none");
    expect(merged).toContain("px-4");
    expect(merged).toContain("text-lg");
    expect(merged).not.toContain("rounded-[999px]");
    expect(merged).not.toContain("px-[8px]");
    expect(merged).not.toContain("text-[0.75rem]");
  });
});
