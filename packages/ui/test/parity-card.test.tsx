import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { type CardRootProps, Card as CssCard } from "../src/components/card/index";
import {
  type CardSize,
  type CardVariant,
  cardSlots,
  cardVariants,
} from "../src/tailwind/card/card-variants";
import { Card as TwCard } from "../src/tailwind/card/index";
import { cn } from "../src/tailwind/lib/cn";
import { type Case, classNames, expectStyles, setMedia, tailwindParity } from "./parity";

// Card in Tailwind CSS v4 (src/tailwind/card) against card.css.

const SIZES: CardSize[] = ["sm", "md", "lg"];
const VARIANTS: CardVariant[] = ["default", "well"];
const OVERRIDES = "rounded-none bg-red-500 shadow-none py-2 gap-1 text-sm outline-red-500";
const PART_OVERRIDES = "px-1 text-red-500 text-lg mt-0";

const tw = tailwindParity(
  classNames(
    ...Object.values(cardSlots),
    ...SIZES.flatMap((size) => VARIANTS.map((variant) => cardVariants({ size, variant }))),
    OVERRIDES,
    PART_OVERRIDES,
  ),
);

type Kit = typeof CssCard;
const make = (name: string, ui: (Card: Kit) => ReactElement): Case => ({
  name,
  css: ui(CssCard),
  tw: ui(TwCard),
});

/** Every part, with or without the Action. */
const full = (Card: Kit, props: CardRootProps = {}) => (
  <Card.Root {...props}>
    <Card.Header>
      <Card.Title>Storage</Card.Title>
      <Card.Description>How much of the disk the app uses, across its volumes.</Card.Description>
      <Card.Action>
        <button type="button">Manage</button>
      </Card.Action>
    </Card.Header>
    <Card.Content>12 GB of 40 GB</Card.Content>
    <Card.Footer>
      Checked a minute ago
      <button type="button">Refresh</button>
    </Card.Footer>
  </Card.Root>
);

const cases: Case[] = [
  ...SIZES.flatMap((size) =>
    VARIANTS.map((variant) => make(`${variant} ${size}`, (Card) => full(Card, { size, variant }))),
  ),
  make("a header without an action", (Card) => (
    <Card.Root>
      <Card.Header>
        <Card.Title>Domains</Card.Title>
        <Card.Description>Where the app answers.</Card.Description>
      </Card.Header>
      <Card.Content>app.example.com</Card.Content>
    </Card.Root>
  )),
  make("a title and an action, no description", (Card) => (
    <Card.Root>
      <Card.Header>
        <Card.Title>Recent activity</Card.Title>
        <Card.Action>
          <a href="#all">View all</a>
        </Card.Action>
      </Card.Header>
    </Card.Root>
  )),
  make("a list that runs to the sides", (Card) => (
    <Card.Root>
      <Card.Header>
        <Card.Title>Events</Card.Title>
      </Card.Header>
      <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
        <li>Deployed</li>
        <li>Restarted</li>
      </ul>
    </Card.Root>
  )),
  make("a long title that wraps beside the action", (Card) => (
    <Card.Root style={{ inlineSize: 240 }}>
      <Card.Header>
        <Card.Title>A title long enough to wrap onto a second line</Card.Title>
        <Card.Action>
          <button type="button">Edit</button>
        </Card.Action>
      </Card.Header>
    </Card.Root>
  )),
  make("a title rendered as h2", (Card) => (
    <Card.Root>
      <Card.Header>
        {/* biome-ignore lint/a11y/useHeadingContent: the Title fills it */}
        <Card.Title render={<h2 />}>Overview</Card.Title>
      </Card.Header>
    </Card.Root>
  )),
  // biome-ignore lint/a11y/useAnchorContent: the Card fills it
  make("a link", (Card) => full(Card, { render: <a href="#storage" /> })),
  make("a button", (Card) => (
    <Card.Root render={<button type="button" />}>
      <Card.Header render={<span />}>
        <Card.Title render={<span />}>WordPress</Card.Title>
        <Card.Description render={<span />}>Sites and blogs.</Card.Description>
      </Card.Header>
      <Card.Content render={<span />}>Install</Card.Content>
    </Card.Root>
  )),
  // biome-ignore lint/a11y/useAnchorContent: the Card fills it
  make("a well link", (Card) => full(Card, { variant: "well", render: <a href="#logs" /> })),
  make("empty", (Card) => <Card.Root />),
];

const states = ["a link", "a button", "a well link"];

describe("Card in Tailwind CSS v4 against card.css", () => {
  test("every variant, size, and layout matches in the light theme", async () => {
    await tw.parity(cases);
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark" });
  });

  test("and in a right-to-left page, where the action sits at the left", async () => {
    await tw.parity(cases, { dir: "rtl" });
  });

  test("and in forced colors, where the transparent outline is the edge", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases);
  });

  test("and with reduced motion and more contrast", async () => {
    await setMedia("reduced-motion");
    await setMedia("more-contrast");
    await tw.parity(cases);
  });

  test("more contrast adds a 1px ring to the shadow, and is the well's only shadow", async () => {
    await setMedia("more-contrast");
    const screen = await render(
      <>
        <CssCard.Root data-case="panel" />
        <CssCard.Root data-case="well" variant="well" />
      </>,
    );
    const shadow = (name: string) => {
      const el = screen.container.querySelector(`[data-case=${name}]`);
      if (!el) throw new Error("not rendered");
      return getComputedStyle(el).boxShadow;
    };
    expect(shadow("panel")).toMatch(/0px 0px 0px 1px/);
    expect(shadow("well").match(/rgb/g)).toHaveLength(1);
    expect(shadow("well")).toMatch(/0px 0px 0px 1px/);
  });

  test("hover changes the tone of a link or a button card; a plain card does not react", async () => {
    for (const name of states) await tw.states(cases, name, "hover");
    await tw.states(cases, "default md", "hover");
  });

  test("held down, a link or a button card takes the pressed tone", async () => {
    for (const name of states) await tw.states(cases, name, "held");
  });

  test("keyboard focus draws the ring, also in forced colors", async () => {
    for (const name of states) await tw.states(cases, name, "focus");
    await setMedia("forced-colors");
    await tw.states(cases, "a link", "focus");
  });

  test("has no transitions or animations", async () => {
    await tw.motion(cases);
  });
});

describe("className on Card in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's, on the root and a part", async () => {
    tw.load();
    const screen = await render(
      <TwCard.Root className={OVERRIDES}>
        <TwCard.Header>
          <TwCard.Title className={PART_OVERRIDES}>Title</TwCard.Title>
          <TwCard.Description className={PART_OVERRIDES}>Description</TwCard.Description>
        </TwCard.Header>
      </TwCard.Root>,
    );
    const card = screen.container.querySelector("[data-slot=card]");
    const title = screen.container.querySelector("[data-slot=card-title]");
    const description = screen.container.querySelector("[data-slot=card-description]");
    if (!card || !title || !description) throw new Error("not rendered");
    expectStyles(card, {
      borderTopLeftRadius: "0px",
      backgroundColor: "oklch(0.637 0.237 25.331)",
      boxShadow: "none",
      paddingTop: "8px",
      rowGap: "4px",
    });
    expectStyles(title, {
      color: "oklch(0.637 0.237 25.331)",
      fontSize: "18px",
      paddingLeft: "4px",
    });
    expectStyles(description, { marginTop: "0px", color: "oklch(0.637 0.237 25.331)" });
  });

  test("a merged class string drops what the user replaces", () => {
    const merged = cn(cardVariants({ variant: "well" }), "bg-red-500");
    expect(merged).toContain("bg-red-500");
    expect(merged).not.toContain("bg-(color:--_bg)");
    expect(merged).toContain("[--_bg:var(--ow-well-bg)]");
    expect(merged).not.toContain("[--_bg:var(--ow-panel)]");
  });
});
