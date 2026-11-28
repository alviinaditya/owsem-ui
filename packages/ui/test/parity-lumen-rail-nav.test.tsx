import type { ReactElement } from "react";
import { describe, expect, test, vi } from "vitest";
import { LumenRailNav as CssLumenRailNav } from "../src/components/lumen-rail-nav/index";
import { glideSlots } from "../src/tailwind/lib/glide/glide-variants";
import { LumenRailNav as TwLumenRailNav } from "../src/tailwind/lumen-rail-nav/index";
import { lumenRailNavSlots } from "../src/tailwind/lumen-rail-nav/lumen-rail-nav-variants";
import { type Case, classNames, frame, PROPS, PSEUDO, setMedia, tailwindParity } from "./parity";

// Lumen Rail Nav in Tailwind CSS v4 (src/tailwind/lumen-rail-nav, with the rail script and Glide)
// against lumen-rail-nav.css and glide.css.

const ROOT_OVERRIDES = "w-72 bg-red-500 text-red-500 opacity-50 text-sm";
const LINK_OVERRIDES =
  "min-h-10 rounded-none px-8 text-red-500 cursor-default data-current:text-green-500 data-glide-active:text-red-500 aria-disabled:text-red-500 aria-disabled:cursor-default focus-visible:outline-red-500 duration-500";
const LIST_OVERRIDES = "m-4 p-4 bg-red-500";

const candidates = classNames(
  ...Object.values(lumenRailNavSlots),
  ...Object.values(glideSlots),
  ROOT_OVERRIDES,
  LINK_OVERRIDES,
  LIST_OVERRIDES,
);
const tw = tailwindParity(candidates);
// A part in the middle of a transition or an animation is measured part way.
const twMotion = tailwindParity(candidates, [
  { what: /^box /, reason: "A transition in progress is measured part way." },
  { what: /^(transform|scale|translate|opacity)$/, reason: "Read part way through the motion." },
]);

// What these parts draw that PROPS leaves out, SVG presentation included.
const props = [
  ...PROPS,
  "visibility",
  "transformOrigin",
  "forcedColorAdjust",
  "marginInlineStart",
  "textTransform",
  "willChange",
  "scale",
  "fill",
  "fillOpacity",
  "stroke",
  "strokeWidth",
  "strokeOpacity",
  "strokeLinecap",
  "strokeLinejoin",
  "opacity",
];
const pseudo = [
  ...PSEUDO,
  "opacity",
  "transform",
  "forcedColorAdjust",
  "willChange",
  "insetInlineStart",
];

type Kit = typeof CssLumenRailNav;
const css: Kit = CssLumenRailNav;
const twind: Kit = TwLumenRailNav;

const Dot = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="6" />
  </svg>
);

interface NavProps {
  kit: Kit;
  current?: string;
  icons?: boolean;
  width?: number;
  rootClassName?: string;
  linkClassName?: string;
  listClassName?: string;
}

function Nav({
  kit,
  current = "explore",
  icons,
  width = 280,
  rootClassName,
  linkClassName,
  listClassName,
}: NavProps): ReactElement {
  const { Root, Group, GroupLabel, List, Node, Link, Icon } = kit;
  const link = (id: string, label: string, extra: { disabled?: boolean } = {}) => (
    <Node>
      <Link
        href={`#${id}`}
        current={current === id}
        className={linkClassName}
        onClick={(event) => event.preventDefault()}
        {...extra}
      >
        {icons ? (
          <Icon>
            <Dot />
          </Icon>
        ) : null}
        {label}
      </Link>
    </Node>
  );
  return (
    <Root aria-label="App" style={{ inlineSize: width }} className={rootClassName}>
      <Group>
        <GroupLabel>Overview</GroupLabel>
        <List className={listClassName}>
          {link("dashboard", "Dashboard")}
          {link("explore", "Explore")}
          {link("templates", "Templates", { disabled: true })}
        </List>
      </Group>
      <Group>
        <GroupLabel>Projects</GroupLabel>
        <List>
          {link("tokens", "Tokens")}
          {link("settings", "Settings")}
        </List>
      </Group>
    </Root>
  );
}

const make = (name: string, nav: Omit<NavProps, "kit">): Case => ({
  name,
  css: <Nav kit={css} {...nav} />,
  tw: <Nav kit={twind} {...nav} />,
});

const cases: Case[] = [
  make("default", {}),
  make("with icons", { icons: true }),
  make("current in the first group", { current: "dashboard" }),
  make("current in the last link", { current: "settings" }),
  make("nothing current", { current: "none" }),
  make("disabled is current", { current: "templates" }),
  make("a user's class", {
    rootClassName: ROOT_OVERRIDES,
    linkClassName: LINK_OVERRIDES,
    listClassName: LIST_OVERRIDES,
  }),
];

const tree = (side: Element) =>
  side.querySelector("[data-slot=lumen-rail-nav-tree]") as HTMLElement;

/** The script has drawn the rail and the first draw is done. */
const drawn = async (side: Element) => {
  await vi.waitFor(() => expect(tree(side).hasAttribute("data-rail")).toBe(true), {
    timeout: 5000,
  });
  await frame();
  await frame();
};

const run = { props, pseudo, prepare: drawn };
/** Before the script has drawn the rail: the server's HTML and the CSS alone. */
const resting = async (side: Element) => {
  await drawn(side);
  tree(side).removeAttribute("data-rail");
  await frame();
};
const link = "[data-slot=lumen-rail-nav-link]:not([data-current])";

describe("Lumen Rail Nav in Tailwind CSS v4 against lumen-rail-nav.css", () => {
  test("every part and state matches in the light theme", { timeout: 60_000 }, async () => {
    await tw.parity(cases, run);
  });

  test("and in the dark theme", { timeout: 60_000 }, async () => {
    await tw.parity(cases, { ...run, theme: "dark" });
  });

  test("and in a right-to-left page, where the layer is mirrored", {
    timeout: 60_000,
  }, async () => {
    await tw.parity(cases, { ...run, dir: "rtl" });
  });

  test("before the script has drawn the rail, CSS draws its resting shape", {
    timeout: 60_000,
  }, async () => {
    await tw.parity(cases, { ...run, prepare: resting });
    await tw.parity(cases, { ...run, prepare: resting, theme: "dark" });
    await tw.parity(cases, { ...run, prepare: resting, dir: "rtl" });
  });

  test("the first draw sets data-instant on the tree: nothing transitions", async () => {
    const instant = async (side: Element) => {
      await drawn(side);
      tree(side).setAttribute("data-instant", "");
      await frame();
    };
    await tw.parity(cases, { ...run, prepare: instant });
    await twMotion.motion(cases, { prepare: instant });
  });

  for (const names of [["lit"], ["hot"], ["disabled"], ["lit", "hot"]]) {
    test(`the rail's stops marked ${names.join(" and ")}, and the parts the light uses while it plays`, {
      timeout: 60_000,
    }, async () => {
      const mark = async (side: Element) => {
        await drawn(side);
        for (const node of side.querySelectorAll(
          "[data-slot=lumen-rail-nav-rail] > g:nth-of-type(1) > g",
        )) {
          for (const name of names) node.setAttribute(`data-${name}`, "");
        }
        for (const part of side.querySelectorAll(
          "[data-slot=lumen-rail-nav-sparks], [data-slot=lumen-rail-nav-flare]",
        )) {
          part.setAttribute("data-on", "");
        }
        await frame();
      };
      await tw.parity(cases, { ...run, prepare: mark });
      await twMotion.motion(cases, { prepare: mark });
    });
  }

  test("forced colors match: system colors, no light, and the resting rail", {
    timeout: 60_000,
  }, async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, run);
    await tw.parity(cases, { ...run, prepare: resting });
    await tw.states(cases, "default", "focus", { ...run, target: link });
    await tw.states(cases, "default", "hover", { ...run, target: link });
  });

  test("reduced motion matches", { timeout: 60_000 }, async () => {
    await setMedia("reduced-motion");
    await tw.parity(cases, run);
    await tw.parity(cases, { ...run, prepare: resting });
  });

  test("more contrast changes the rail and the stops the same way", async () => {
    await setMedia("more-contrast");
    await tw.parity(cases, run);
  });

  test("a real hover warms a link's stop and lights it through Glide", {
    timeout: 60_000,
  }, async () => {
    const target = { ...run, target: link };
    await tw.states(cases, "default", "hover", target);
    await tw.states(cases, "default", "hover", { ...target, theme: "dark" });
    await tw.states(cases, "default", "hover", { ...target, dir: "rtl" });
    await tw.states(cases, "with icons", "hover", target);
    await tw.states(cases, "default", "hover", {
      ...run,
      target: "[data-slot=lumen-rail-nav-link][aria-disabled=true]",
    });
    await tw.states(cases, "default", "hover", {
      ...run,
      target: "[data-slot=lumen-rail-nav-link][data-current]",
    });
  });

  test("keyboard focus draws the ring inside the row", { timeout: 60_000 }, async () => {
    const target = { ...run, target: link };
    await tw.states(cases, "default", "focus", target);
    await tw.states(cases, "default", "focus", { ...target, dir: "rtl" });
    await tw.states(cases, "a user's class", "focus", target);
  });

  test("a held press changes nothing on a link", async () => {
    await tw.states(cases, "default", "held", { ...run, target: link });
  });

  test("transitions are authored the same in both flavors", { timeout: 60_000 }, async () => {
    await twMotion.motion(cases, { prepare: drawn });
  });
});
