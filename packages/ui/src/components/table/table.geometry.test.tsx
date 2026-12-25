import { type CSSProperties, useState } from "react";
import { describe, expect, onTestFinished, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Table } from "./index";

const root = document.documentElement;

/** Folds take 30 s here, so a test can stop them part way and no stalled frame can finish them. */
function slow() {
  root.style.setProperty("--ow-motion-scale", "100");
  onTestFinished(() => {
    root.style.removeProperty("--ow-motion-scale");
  });
}

const zoom = (size: string) => {
  root.style.fontSize = size;
  onTestFinished(() => {
    root.style.fontSize = "";
  });
};

/** The transitions that are running now. */
const transitions = () =>
  document.getAnimations().filter((animation) => animation instanceof CSSTransition);

/** Stops the fold at `progress` of its way. */
async function seek(progress: number) {
  await expect.poll(() => transitions().length).toBeGreaterThan(0);
  for (const animation of transitions()) {
    animation.pause();
    const { duration } = animation.effect?.getComputedTiming() ?? {};
    animation.currentTime = Number(duration) * progress;
  }
}

const finish = () => {
  for (const animation of transitions()) animation.finish();
};

const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const q = (selector: string) => {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) throw new Error(`no ${selector}`);
  return el;
};
const height = (el: Element) => el.getBoundingClientRect().height;
const columns = () => all("thead th").map((th) => th.getBoundingClientRect().width);

function Tasks({
  layout = "table",
  size,
  width = 640,
  owner = true,
  style,
}: {
  layout?: "table" | "stack";
  size?: "default" | "sm";
  width?: number;
  /** Whether the last column shows. */
  owner?: boolean;
  style?: CSSProperties;
}) {
  return (
    <Table.Root
      layout={layout}
      size={size}
      style={{ inlineSize: width, ...style }}
      aria-label="Tasks"
    >
      <Table.Header>
        <Table.Row>
          <Table.Head fit>
            <input type="checkbox" aria-label="All" />
          </Table.Head>
          <Table.Head>Task</Table.Head>
          {owner ? <Table.Head>Owner</Table.Head> : null}
        </Table.Row>
      </Table.Header>
      {[
        // The longest title is in the group that folds, so the columns depend on it.
        ["To do", "Write the announcement for the spring release of the app"],
        ["Done", "Ship it"],
      ].map(([status, title]) => (
        <Table.Group key={status}>
          <Table.GroupLabel count={1}>{status}</Table.GroupLabel>
          <Table.Row>
            <Table.Cell fit>
              <input type="checkbox" aria-label={title} />
            </Table.Cell>
            <Table.Cell>{title}</Table.Cell>
            {owner ? <Table.Cell>Ada Lovelace</Table.Cell> : null}
          </Table.Row>
          <Table.AddRow>Add task</Table.AddRow>
        </Table.Group>
      ))}
    </Table.Root>
  );
}

const first = () => q('[data-slot="table-group"]');
const folding = () => [...first().querySelectorAll<HTMLElement>("tr:not(:first-child)")];
const trigger = () => q('[data-slot="table-group-trigger"]');

describe("Table group geometry", () => {
  for (const layout of ["table", "stack"] as const) {
    for (const fontSize of ["100%", "116%"]) {
      test(`${layout} at ${fontSize}: rows fold to nothing and back, part way in between`, async () => {
        zoom(fontSize);
        slow();
        await render(<Tasks layout={layout} width={layout === "stack" ? 340 : 640} />);
        const open = folding().map(height);
        const next = () => q('[data-slot="table-group"] + [data-slot="table-group"]');
        const top = next().getBoundingClientRect().top;
        const widths = columns();
        expect(transitions()).toEqual([]);

        await userEvent.click(trigger());
        await seek(0.3);
        for (const [i, row] of folding().entries()) {
          expect(height(row)).toBeGreaterThan(0.5);
          expect(height(row)).toBeLessThan((open[i] as number) - 0.5);
        }
        if (layout === "table") expect(columns()).toEqual(widths);
        finish();
        await expect.poll(() => first().querySelector("[data-folding]")).toBeNull();
        for (const row of folding()) expect(height(row)).toBeLessThanOrEqual(0.5);
        const folded = open.reduce((sum, value) => sum + value, 0);
        expect(Math.abs(top - next().getBoundingClientRect().top - folded)).toBeLessThanOrEqual(1);
        // The columns never move: folded cells still count toward their widths.
        if (layout === "table") expect(columns()).toEqual(widths);

        await userEvent.click(trigger());
        await seek(0.3);
        for (const [i, row] of folding().entries()) {
          expect(height(row)).toBeGreaterThan(0.5);
          expect(height(row)).toBeLessThan((open[i] as number) - 0.5);
        }
        finish();
        await expect.poll(() => first().querySelector("[data-folding]")).toBeNull();
        expect(folding().map(height)).toEqual(open);
        if (layout === "table") expect(columns()).toEqual(widths);
      });
    }
  }

  for (const size of ["default", "sm"] as const) {
    test(`the add row is as tall as a row, with a target of 24px or more, size ${size}`, async () => {
      for (const fontSize of ["100%", "116%"]) {
        zoom(fontSize);
        const screen = await render(<Tasks size={size} />);
        const [, add] = folding();
        // A row of one line: its padding, the line, and the hairline.
        const cell = getComputedStyle(q("tbody tr:nth-child(2) td:nth-child(2)"));
        const line =
          Number.parseFloat(cell.paddingTop) +
          Number.parseFloat(cell.paddingBottom) +
          Number.parseFloat(cell.lineHeight) +
          Number.parseFloat(cell.borderBottomWidth);
        expect(Math.abs(line - height(add as Element))).toBeLessThanOrEqual(1.5);
        expect(height(q('[data-slot="table-add-button"]'))).toBeGreaterThanOrEqual(24);
        expect(height(trigger())).toBeGreaterThanOrEqual(24);
        await screen.unmount();
      }
    });
  }

  test("the group's button and the add button are as wide as the table", async () => {
    await render(<Tasks />);
    const table = q("table").getBoundingClientRect().width;
    expect(Math.abs(trigger().getBoundingClientRect().width - table)).toBeLessThanOrEqual(1);
    const add = q('[data-slot="table-add-button"]').getBoundingClientRect().width;
    expect(Math.abs(add - (table - 8))).toBeLessThanOrEqual(1);
  });

  test("a hidden column leaves no gap: the label and add rows span what is left", async () => {
    for (const layout of ["table", "stack"] as const) {
      const screen = await render(<Tasks layout={layout} />);
      const spans = () =>
        all('[data-slot="table-group-label"], [data-slot="table-add-cell"]').map((cell) =>
          cell.getAttribute("colspan"),
        );
      expect(new Set(spans())).toEqual(new Set(["3"]));
      await screen.rerender(<Tasks layout={layout} owner={false} />);
      await expect.poll(() => new Set(spans())).toEqual(new Set(["2"]));
      const card = q('[data-slot="table-table"]').getBoundingClientRect();
      for (const cell of all('[data-slot="table-add-cell"], tbody tr > :last-child')) {
        expect(Math.abs(cell.getBoundingClientRect().right - card.right)).toBeLessThanOrEqual(
          layout === "table" ? 0.5 : 15,
        );
      }
      if (layout === "stack") expect(all("[data-label=Owner]")).toEqual([]);
      await screen.rerender(<Tasks layout={layout} />);
      await expect.poll(() => new Set(spans())).toEqual(new Set(["3"]));
      if (layout === "stack") await expect.poll(() => all("[data-label=Owner]").length).toBe(2);
      await screen.unmount();
    }
  });

  test("with reduced motion it folds at once", async () => {
    await commands.setReducedMotion("reduce");
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await render(<Tasks />);
    await userEvent.click(trigger());
    for (const row of folding()) expect(height(row)).toBeLessThanOrEqual(0.5);
    expect(transitions().filter((a) => a.transitionProperty !== "background-color")).toEqual([]);
    await expect.poll(() => first().querySelector("[data-folding]")).toBeNull();
  });

  test("nothing animates on mount, or when the layout changes", async () => {
    slow();
    const screen = await render(<Tasks />);
    expect(transitions()).toEqual([]);
    await screen.rerender(<Tasks layout="stack" />);
    expect(transitions()).toEqual([]);
  });
});

describe("Table selection geometry", () => {
  for (const fontSize of ["100%", "116%"]) {
    test(`a fit column is as wide as its checkbox, and selecting moves nothing, at ${fontSize}`, async () => {
      zoom(fontSize);
      function Selecting() {
        const [selected, setSelected] = useState(false);
        return (
          <Table.Root layout="table" style={{ inlineSize: 640 }} aria-label="Tasks">
            <Table.Body>
              <Table.Row selected={selected}>
                <Table.Cell fit>
                  <input
                    type="checkbox"
                    aria-label="Select"
                    checked={selected}
                    onChange={(event) => setSelected(event.target.checked)}
                  />
                </Table.Cell>
                <Table.Cell>Ship it</Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table.Root>
        );
      }
      await render(<Selecting />);
      const cell = q("td[data-fit]");
      const style = getComputedStyle(cell);
      const content =
        q("input").getBoundingClientRect().width +
        Number.parseFloat(getComputedStyle(q("input")).marginLeft) +
        Number.parseFloat(getComputedStyle(q("input")).marginRight) +
        Number.parseFloat(style.paddingLeft) +
        Number.parseFloat(style.paddingRight);
      const width = cell.getBoundingClientRect().width;
      expect(Math.abs(width - content)).toBeLessThanOrEqual(1);
      await userEvent.click(q("input"));
      expect(q("tr").hasAttribute("data-selected")).toBe(true);
      expect(cell.getBoundingClientRect().width).toBe(width);
    });
  }

  test("stacked, a fit first cell sits beside the title, and the rest under the title", async () => {
    await render(<Tasks layout="stack" width={340} />);
    const [check, title, owner] = [...(folding()[0] as Element).children].map((cell) =>
      cell.getBoundingClientRect(),
    ) as [DOMRect, DOMRect, DOMRect];
    // The checkbox keeps its width, with a gap before the title.
    expect(title.left - q("tbody input").getBoundingClientRect().right).toBeGreaterThanOrEqual(8);
    expect(Math.abs(title.top - check.top)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(owner.left - title.left)).toBeLessThanOrEqual(0.5);
    expect(owner.top).toBeGreaterThan(title.bottom - 0.5);
    expect(getComputedStyle(q("tbody tr td:nth-child(2)")).fontWeight).toBe("600");
    expect(getComputedStyle(q("tbody tr td:nth-child(2)"), "::before").content).toBe("none");
  });
});
