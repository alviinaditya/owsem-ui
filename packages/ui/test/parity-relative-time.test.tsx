import { describe, test } from "vitest";
import { RelativeTime as CssTime } from "../src/components/relative-time/index";
import { RelativeTime as TwTime } from "../src/tailwind/relative-time/index";
import { relativeTimeSlots } from "../src/tailwind/relative-time/relative-time-variants";
import { type Case, classNames, PROPS, tailwindParity } from "./parity";

// Relative Time in Tailwind CSS v4 (src/tailwind/relative-time) against relative-time.css.

const tw = tailwindParity(classNames(relativeTimeSlots.root, "font-bold whitespace-normal"));
const NOW = Date.parse("2026-12-25T12:00:00Z");
const props = [...PROPS, "fontVariantNumeric"];

const make = (name: string, className?: string): Case => ({
  name,
  css: <CssTime date={NOW - 60_000} now={NOW} />,
  tw: <TwTime date={NOW - 60_000} now={NOW} className={className} />,
});

const cases = [make("default")];

describe("Relative Time in Tailwind CSS v4 against relative-time.css", () => {
  test("matches in both themes and right to left", async () => {
    await tw.parity(cases, { props });
    await tw.parity(cases, { props, theme: "dark" });
    await tw.parity(cases, { props, dir: "rtl" });
  });
});
