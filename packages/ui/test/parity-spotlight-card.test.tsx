import { describe, test } from "vitest";
import { render } from "vitest-browser-react";
import { SpotlightCard as CssSpotlightCard } from "../src/components/spotlight-card/index";
import { SpotlightCard as TwSpotlightCard } from "../src/tailwind/spotlight-card/index";
import { spotlightCardSlots } from "../src/tailwind/spotlight-card/spotlight-card-variants";
import { type Case, classNames, expectStyles, PROPS, setMedia, tailwindParity } from "./parity";

// Spotlight Card in Tailwind CSS v4 (src/tailwind/spotlight-card) against spotlight-card.css.

// What the light draws that PROPS leaves out: the discs' gradients, the ring's mask, and the move.
const props = [...PROPS, "translate", "mask-image", "mask-composite", "background-image"];

const OVERRIDES = "p-8 rounded-none opacity-50 bg-red-500";
const tw = tailwindParity(classNames(...Object.values(spotlightCardSlots), OVERRIDES));

type Kit = typeof CssSpotlightCard;
const make = (name: string, ui: (kit: Kit) => React.ReactElement): Case => ({
  name,
  css: ui(CssSpotlightCard),
  tw: ui(TwSpotlightCard),
});

const cases: Case[] = [
  make("one card", (S) => (
    <S.Root style={{ inlineSize: 200 }}>
      <b>Title</b>
      <p>Text</p>
    </S.Root>
  )),
  make("one card, lit", (S) => (
    <S.Root
      data-lit=""
      style={{ inlineSize: 200, "--_x": "60px", "--_y": "30px" } as React.CSSProperties}
    >
      <b>Title</b>
    </S.Root>
  )),
  make("a link", (S) => (
    <S.Root render={<a href="#x" />} style={{ display: "block", inlineSize: 200 }}>
      Link
    </S.Root>
  )),
  make("in a group, lit", (S) => (
    <S.Group data-lit="" style={{ display: "grid", gridTemplateColumns: "160px 160px", gap: 16 }}>
      {[40, -136].map((x) => (
        <S.Root key={x} style={{ "--_x": `${x}px`, "--_y": "20px" } as React.CSSProperties}>
          Card
        </S.Root>
      ))}
    </S.Group>
  )),
  make("glow off", (S) => (
    <S.Root
      data-lit=""
      style={{ "--ow-glow": 0, "--_x": "20px", "--_y": "20px" } as React.CSSProperties}
    >
      Plain
    </S.Root>
  )),
  make("recolored", (S) => (
    <S.Root
      data-lit=""
      style={
        { "--ow-accent": "rgb(220 38 38)", "--_x": "20px", "--_y": "20px" } as React.CSSProperties
      }
    >
      Red
    </S.Root>
  )),
];

describe("Spotlight Card in Tailwind CSS v4 against spotlight-card.css", () => {
  test("every case matches in the light theme", async () => {
    await tw.parity(cases, { props });
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark", props });
  });

  test("and in a right-to-left page", async () => {
    await tw.parity(cases, { dir: "rtl", props });
  });

  test("reduced motion, forced colors, and more contrast match", async () => {
    await setMedia("reduced-motion");
    await tw.parity(cases, { props });
    await setMedia("forced-colors");
    await tw.parity(cases, { props });
    await setMedia("more-contrast");
    await tw.parity(cases, { props });
  });

  test("transitions are the same: properties, durations, easings", async () => {
    await tw.motion(cases, { props });
  });
});

describe("className on Spotlight Card in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    tw.load();
    const screen = await render(
      <TwSpotlightCard.Root className={OVERRIDES}>x</TwSpotlightCard.Root>,
    );
    const root = screen.container.firstElementChild;
    if (!root) throw new Error("not rendered");
    expectStyles(root, { padding: "32px", opacity: "0.5", borderRadius: "0px" });
  });
});
