import { type CSSProperties, createRef, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Table } from "./index";

const root = document.documentElement;

const COLUMNS = ["Name", "Type", "Default", "Description"];
const ROWS = [
  ["size", "string", "md", "How large it is"],
  ["disabled", "boolean", "false", "Blocks interaction"],
];

function Plain({
  width = 600,
  ...rest
}: {
  width?: number | string;
  layout?: "table" | "stack" | "auto";
  stackBelow?: number;
  size?: "default" | "sm";
  caption?: ReactNode;
  style?: CSSProperties;
  tableProps?: Record<string, unknown>;
  dir?: "ltr" | "rtl";
  /** Leaves the header row out. */
  headless?: boolean;
}) {
  const { caption, style, headless, ...props } = rest;
  return (
    <Table.Root {...props} style={{ inlineSize: width, ...style }}>
      {caption ? <Table.Caption>{caption}</Table.Caption> : null}
      {headless ? null : (
        <Table.Header>
          <Table.Row>
            {COLUMNS.map((name) => (
              <Table.Head key={name}>{name}</Table.Head>
            ))}
          </Table.Row>
        </Table.Header>
      )}
      <Table.Body>
        {ROWS.map((row) => (
          <Table.Row key={row[0]}>
            {row.map((value) => (
              <Table.Cell key={value}>{value}</Table.Cell>
            ))}
          </Table.Row>
        ))}
      </Table.Body>
      <Table.Footer>
        <Table.Row>
          <Table.Cell>Total</Table.Cell>
          <Table.Cell>2</Table.Cell>
          <Table.Cell />
          <Table.Cell />
        </Table.Row>
      </Table.Footer>
    </Table.Root>
  );
}

/** The rows of ROWS, each a row that opens, after an optional plain body. */
function Expanding({
  width = 600,
  open = [],
  layout,
  plainFirst,
  colSpan,
  panel,
}: {
  width?: number;
  open?: number[];
  layout?: "table" | "stack";
  plainFirst?: boolean;
  colSpan?: number;
  panel?: ReactNode;
}) {
  return (
    <Table.Root layout={layout} aria-label="Expanding" style={{ inlineSize: width }}>
      <Table.Header>
        <Table.Row>
          {COLUMNS.map((name) => (
            <Table.Head key={name}>{name}</Table.Head>
          ))}
        </Table.Row>
      </Table.Header>
      {plainFirst ? (
        <Table.Body>
          <Table.Row>
            {["id", "string", "", "Its id"].map((value) => (
              <Table.Cell key={value}>{value}</Table.Cell>
            ))}
          </Table.Row>
        </Table.Body>
      ) : null}
      {ROWS.map((row, i) => (
        <Table.Expandable key={row[0]} defaultOpen={open.includes(i)}>
          <Table.Row>
            <Table.Cell>
              <Table.ExpandableTrigger>{row[0]}</Table.ExpandableTrigger>
            </Table.Cell>
            {row.slice(1).map((value) => (
              <Table.Cell key={value}>{value}</Table.Cell>
            ))}
          </Table.Row>
          <Table.ExpandablePanel colSpan={colSpan}>
            {panel ?? `About ${row[0]}`}
          </Table.ExpandablePanel>
        </Table.Expandable>
      ))}
    </Table.Root>
  );
}

function Wide({ columns = 14 }: { columns?: number }) {
  const names = Array.from({ length: columns }, (_, i) => `Column ${i}`);
  return (
    <Table.Root layout="table" style={{ inlineSize: 400 }}>
      <Table.Caption>Wide table</Table.Caption>
      <Table.Header>
        <Table.Row>
          {names.map((name) => (
            <Table.Head key={name} style={{ whiteSpace: "nowrap" }}>
              {name}
            </Table.Head>
          ))}
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          {names.map((name) => (
            <Table.Cell key={name} style={{ whiteSpace: "nowrap" }}>
              {name} value
            </Table.Cell>
          ))}
        </Table.Row>
      </Table.Body>
    </Table.Root>
  );
}

const q = <T extends HTMLElement = HTMLElement>(selector: string, scope: ParentNode = document) => {
  const el = scope.querySelector<T>(selector);
  if (!el) throw new Error(`no ${selector}`);
  return el;
};
const scroller = () => q(".ow-table__scroll");
const flags = () => [
  scroller().hasAttribute("data-overflow-x-start"),
  scroller().hasAttribute("data-overflow-x-end"),
];

/** Resolves a value of `property` (e.g. a token) to its computed form inside `scope`. */
function resolve(property: string, value: string, scope: Element = document.body): string {
  const probe = document.createElement("span");
  probe.style.setProperty(property, value);
  scope.append(probe);
  const computed = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return computed;
}

describe("Table", () => {
  test("is a table with row groups, column headings with scope, and cells", async () => {
    const screen = await render(<Plain caption="Props" />);
    const table = q(".ow-table__table");
    expect(table.getAttribute("role")).toBeNull();
    expect(q(".ow-table").tagName).toBe("DIV");
    expect(q("caption", table).textContent).toBe("Props");
    expect(table.querySelectorAll("thead, tbody, tfoot")).toHaveLength(3);
    const heads = [...table.querySelectorAll("thead th")];
    expect(heads.map((th) => th.getAttribute("scope"))).toEqual(Array(4).fill("col"));
    expect(table.querySelectorAll("tbody td")).toHaveLength(8);
    await expect.element(screen.getByRole("table", { name: "Props" })).toBeVisible();
    await expect.element(screen.getByRole("columnheader", { name: "Type" })).toBeVisible();
    await expect.element(screen.getByRole("cell", { name: "boolean" })).toBeVisible();
    expect(screen.getByRole("rowgroup").elements()).toHaveLength(3);
  });

  test("a heading cell in the body is a row heading, and scope can be set", async () => {
    await render(
      <Table.Root>
        <Table.Body>
          <Table.Row>
            <Table.Head>Row</Table.Head>
            <Table.Head scope="colgroup">Group</Table.Head>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    );
    expect([...document.querySelectorAll("th")].map((th) => th.getAttribute("scope"))).toEqual([
      "row",
      "colgroup",
    ]);
  });

  test("every part takes className, style, ref, and render", async () => {
    const refs = {
      root: createRef<HTMLDivElement>(),
      caption: createRef<HTMLTableCaptionElement>(),
      header: createRef<HTMLTableSectionElement>(),
      body: createRef<HTMLTableSectionElement>(),
      footer: createRef<HTMLTableSectionElement>(),
      row: createRef<HTMLTableRowElement>(),
      head: createRef<HTMLTableCellElement>(),
      cell: createRef<HTMLTableCellElement>(),
      table: createRef<HTMLTableElement>(),
    };
    const style = { opacity: 0.9 };
    await render(
      <Table.Root
        ref={refs.root}
        className="mine"
        style={style}
        tableProps={{ ref: refs.table, className: "mine-table", "aria-rowcount": 3 }}
      >
        <Table.Caption ref={refs.caption} className="mine" style={style}>
          Title
        </Table.Caption>
        <Table.Header ref={refs.header} className="mine" style={style}>
          <Table.Row ref={refs.row} className="mine" style={style}>
            <Table.Head ref={refs.head} className="mine" style={style}>
              A
            </Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body ref={refs.body} className="mine" style={style}>
          <Table.Row>
            <Table.Cell ref={refs.cell} className="mine" style={style}>
              a
            </Table.Cell>
          </Table.Row>
        </Table.Body>
        <Table.Footer ref={refs.footer} className="mine" style={style}>
          <Table.Row>
            <Table.Cell>f</Table.Cell>
          </Table.Row>
        </Table.Footer>
      </Table.Root>,
    );
    const names = {
      root: "ow-table",
      caption: "ow-table__caption",
      header: "ow-table__header",
      body: "ow-table__body",
      footer: "ow-table__footer",
      row: "ow-table__row",
      head: "ow-table__head",
      cell: "ow-table__cell",
    } as const;
    for (const [key, name] of Object.entries(names)) {
      const el = refs[key as keyof typeof names].current;
      expect(el, key).toBeInstanceOf(HTMLElement);
      expect(el?.classList.contains(name), key).toBe(true);
      expect(el?.classList.contains("mine"), key).toBe(true);
      expect(el?.style.opacity, key).toBe("0.9");
    }
    expect(refs.table.current?.tagName).toBe("TABLE");
    expect(refs.table.current?.className).toBe("ow-table__table mine-table");
    expect(refs.table.current?.getAttribute("aria-rowcount")).toBe("3");

    await render(
      <Table.Root render={<section data-x="" />}>
        <Table.Body render={<tbody data-b="" />}>
          <Table.Row render={<tr data-r="" />}>
            <Table.Cell render={<td data-c="" />}>x</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    );
    expect(q("section[data-x].ow-table")).toBeTruthy();
    expect(q("tbody[data-b].ow-table__body")).toBeTruthy();
    expect(q("tr[data-r].ow-table__row")).toBeTruthy();
    expect(q("td[data-c].ow-table__cell")).toBeTruthy();
  });

  test("an unlayered rule on a className beats the component's own values", async () => {
    const style = document.createElement("style");
    style.textContent = ".mine-cell { padding: 3px; } .mine-root { border-radius: 2px; }";
    document.head.append(style);
    onTestFinished(() => style.remove());
    await render(
      <Table.Root className="mine-root">
        <Table.Body>
          <Table.Row>
            <Table.Cell className="mine-cell">x</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    );
    expect(getComputedStyle(q(".ow-table__cell")).paddingTop).toBe("3px");
    expect(getComputedStyle(q(".ow-table")).borderTopLeftRadius).toBe("2px");
  });

  test("is a card: panel fill, radius, and surface shadow, with the content clipped to it", async () => {
    await render(<Plain />);
    const card = getComputedStyle(q(".ow-table"));
    expect(card.backgroundColor).toBe(resolve("background-color", "var(--ow-panel)"));
    expect(card.boxShadow).toBe(resolve("box-shadow", "var(--ow-surface-shadow)"));
    expect(card.borderTopLeftRadius).toBe(resolve("border-radius", "var(--ow-radius)"));
    expect(getComputedStyle(scroller()).borderTopLeftRadius).toBe(card.borderTopLeftRadius);
  });

  test("the header is muted on the table's faint tint; body rows are split by hairlines, none after the last", async () => {
    await render(<Plain />);
    const tint = resolve("background-color", "color-mix(in oklab, var(--ow-fg) 4%, transparent)");
    const panel = resolve("background-color", "var(--ow-panel)");
    // The tint is on the table, under the header row, which lets it through.
    expect(getComputedStyle(q(".ow-table__table")).backgroundColor).toBe(tint);
    const head = getComputedStyle(q("thead th"));
    expect(head.color).toBe(resolve("color", "var(--ow-muted)"));
    expect(head.fontWeight).toBe("500");
    expect(head.textTransform).toBe("none");
    expect(head.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(head.borderBottomWidth).toBe("0px");
    expect(head.borderLeftWidth).toBe("0px");
    const rows = [...document.querySelectorAll("tbody tr")];
    const border = (row: Element) => getComputedStyle(q("td", row)).borderBottomWidth;
    expect(rows.map(border)).toEqual(["1px", "0px"]);
    const cell = getComputedStyle(q("tbody td"));
    expect(cell.color).toBe(resolve("color", "var(--ow-fg)"));
    expect(cell.backgroundColor).toBe(panel);
    expect(cell.verticalAlign).toBe("top");
    expect([cell.paddingTop, cell.paddingLeft]).toEqual(["10px", "14px"]);
    // The footer is in the sheet, under a hairline.
    const foot = getComputedStyle(q("tfoot td"));
    expect(foot.borderTopWidth).toBe("1px");
    expect(foot.backgroundColor).toBe(panel);
  });

  test("the body is a sheet: a hairline under the header that curves down at both ends", async () => {
    await render(<Plain />);
    const first = [...document.querySelectorAll<HTMLElement>("tbody tr:first-child td")];
    const inner = `${Number.parseFloat(resolve("border-radius", "var(--ow-radius)")) - 4}px`;
    for (const cell of first) {
      expect(getComputedStyle(cell).borderTopWidth).toBe("1px");
      expect(getComputedStyle(cell).borderTopColor).toBe(resolve("color", "var(--ow-line)"));
    }
    const radii = (cell: Element) => {
      const style = getComputedStyle(cell);
      return [style.borderTopLeftRadius, style.borderTopRightRadius];
    };
    expect(first.map(radii)).toEqual([
      [inner, "0px"],
      ["0px", "0px"],
      ["0px", "0px"],
      ["0px", inner],
    ]);
    // Only the first row: the others are split by the hairlines below them.
    expect(getComputedStyle(q("tbody tr:nth-child(2) td")).borderTopWidth).toBe("0px");
    // The curve shows the header's tint: the corner's pixel is not the cell's own.
    const corner = first[0] as HTMLElement;
    expect(getComputedStyle(corner.closest("table") as Element).backgroundColor).not.toBe(
      getComputedStyle(corner).backgroundColor,
    );
  });

  test("the sheet's curves follow the writing direction", async () => {
    await render(<Plain dir="rtl" />);
    const first = [...document.querySelectorAll<HTMLElement>("tbody tr:first-child td")];
    const inner = `${Number.parseFloat(resolve("border-radius", "var(--ow-radius)")) - 4}px`;
    // In RTL the first cell is at the right.
    expect(getComputedStyle(first[0] as Element).borderTopRightRadius).toBe(inner);
    expect(getComputedStyle(first[0] as Element).borderTopLeftRadius).toBe("0px");
    expect(getComputedStyle(first[3] as Element).borderTopLeftRadius).toBe(inner);
  });

  test("a radius under 4px leaves the sheet square, never negative", async () => {
    await render(<Plain style={{ "--ow-radius": "2px" } as CSSProperties} />);
    expect(getComputedStyle(q("tbody td")).borderTopLeftRadius).toBe("0px");
  });

  test("with no header there is no tint and no sheet edge", async () => {
    await render(<Plain headless />);
    expect(getComputedStyle(q(".ow-table__table")).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    const cell = getComputedStyle(q("tbody td"));
    expect(cell.borderTopWidth).toBe("0px");
    expect(cell.borderTopLeftRadius).toBe("0px");
  });

  test("size sm tightens the cells", async () => {
    await render(<Plain size="sm" />);
    const cell = getComputedStyle(q("tbody td"));
    expect([cell.paddingTop, cell.paddingLeft]).toEqual(["6px", "12px"]);
  });

  test("the caption sits above the card, not inside it, and can be visually hidden", async () => {
    await render(<Plain caption="Props" />);
    const card = q(".ow-table").getBoundingClientRect();
    const caption = q("caption").getBoundingClientRect();
    expect(caption.bottom).toBeLessThanOrEqual(card.top);
    expect(caption.height).toBeGreaterThan(10);
    expect(getComputedStyle(q(".ow-table")).marginTop).toBe("28px");
    await render(
      <Table.Root>
        <Table.Caption visuallyHidden>Hidden</Table.Caption>
        <Table.Body>
          <Table.Row>
            <Table.Cell>x</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    );
    const hidden = document.querySelectorAll("caption")[1] as HTMLElement;
    expect(hidden.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    expect(hidden.closest(".ow-table")).not.toBeNull();
    expect(getComputedStyle(hidden.closest(".ow-table") as Element).marginTop).toBe("0px");
  });
});

describe("Table layout", () => {
  const stacked = () => q(".ow-table").getAttribute("data-layout") === "stack";

  test("table keeps the table; stack stacks at any width", async () => {
    await render(
      <>
        <Plain width={200} layout="table" />
        <Plain width={900} layout="stack" />
      </>,
    );
    const [a, b] = [...document.querySelectorAll(".ow-table")];
    expect(a?.getAttribute("data-layout")).toBe("table");
    expect(b?.getAttribute("data-layout")).toBe("stack");
  });

  test("auto stacks under stackBelow, measured on the Root, and follows a resize", async () => {
    const screen = await render(<Plain width={479} />);
    expect(stacked()).toBe(true);
    await screen.rerender(<Plain width={480} />);
    await expect.poll(stacked).toBe(false);
    await screen.rerender(<Plain width={700} stackBelow={720} />);
    await expect.poll(stacked).toBe(true);
    await screen.rerender(<Plain width="100%" stackBelow={100} />);
    await expect.poll(stacked).toBe(false);
  });

  test("auto reads the Root's layout width, so a scaled ancestor does not stack it", async () => {
    await render(
      <div style={{ scale: "0.5", transformOrigin: "0 0" }}>
        <Plain width={600} />
      </div>,
    );
    expect(q(".ow-table").getBoundingClientRect().width).toBeLessThan(480);
    expect(stacked()).toBe(false);
  });

  test("auto never stacks a table of two columns", async () => {
    await render(
      <Table.Root style={{ inlineSize: 200 }}>
        <Table.Header>
          <Table.Row>
            <Table.Head>Class</Table.Head>
            <Table.Head>Part</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>ow-table</Table.Cell>
            <Table.Cell>Root</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    );
    await settle();
    expect(stacked()).toBe(false);
  });

  test("a stacked row grows with its content: heading and value on one line, nothing crosses the hairline", async () => {
    await render(
      <Table.Root layout="stack" style={{ inlineSize: 300 }}>
        <Table.Header>
          <Table.Row>
            <Table.Head>Name</Table.Head>
            <Table.Head>Present when</Table.Head>
            <Table.Head>Notes</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {[1, 2].map((n) => (
            <Table.Row key={n}>
              <Table.Cell>row {n}</Table.Cell>
              <Table.Cell>
                {"A long value that has to wrap onto several lines ".repeat(3)}
              </Table.Cell>
              <Table.Cell>short</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>,
    );
    const [row] = [...document.querySelectorAll("tbody tr")];
    const cells = [...(row as Element).querySelectorAll("td")];
    const label = (el: Element) => getComputedStyle(el, "::before");
    expect(label(cells[1] as Element).whiteSpace).toBe("nowrap");
    const rowBox = (row as Element).getBoundingClientRect();
    for (const cell of cells) {
      const box = cell.getBoundingClientRect();
      expect(box.bottom).toBeLessThanOrEqual(rowBox.bottom + 0.5);
      expect(cell.scrollWidth).toBeLessThanOrEqual(cell.clientWidth + 1);
    }
    // The heading column is shared: the values start at the same x.
    const x = cells
      .slice(1)
      .map((c) => c.querySelector(".ow-table__value")?.getBoundingClientRect().left);
    expect(x[0]).toBe(x[1]);
  });

  test("header labels flow to the stacked cells by column; the first cell is the title", async () => {
    await render(
      <Table.Root layout="stack" style={{ inlineSize: 360 }}>
        <Table.Header>
          <Table.Row>
            <Table.Head>Name</Table.Head>
            <Table.Head>
              <span>Type</span> <em>(TS)</em>
            </Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>size</Table.Cell>
            <Table.Cell>string</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    );
    const cells = [...document.querySelectorAll<HTMLElement>("tbody td")];
    await expect.poll(() => cells[1]?.getAttribute("data-label")).toBe("Type (TS)");
    const pseudo = (el: Element) => getComputedStyle(el, "::before").content;
    expect(pseudo(cells[1] as Element)).toBe('"Type (TS)"');
    expect(pseudo(cells[0] as Element)).toBe("none");
    expect(getComputedStyle(cells[0] as Element).fontWeight).toBe("600");
    expect(getComputedStyle(cells[1] as Element).display).toBe("grid");
    expect(getComputedStyle(cells[0] as Element).display).toBe("block");
    expect(getComputedStyle(q("tbody tr")).display).toBe("grid");
  });

  test("stacked, the header row stays for screen readers and roles are stated", async () => {
    const screen = await render(<Plain layout="stack" width={360} />);
    const header = q("thead").getBoundingClientRect();
    expect(header.width).toBeLessThanOrEqual(1);
    await expect.element(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByRole("columnheader").elements()).toHaveLength(4);
    expect(screen.getByRole("row").elements()).toHaveLength(4);
    expect(screen.getByRole("cell").elements().length).toBeGreaterThan(8);
    // Rows are blocks; an empty cell leaves no gap.
    const rows = [...document.querySelectorAll("tbody tr")];
    expect(rows[1]?.getBoundingClientRect().top).toBeGreaterThan(
      (rows[0]?.getBoundingClientRect().bottom ?? 0) - 1,
    );
    expect(getComputedStyle(q("tfoot td:last-child")).display).toBe("none");
  });

  test("stacked rows still have hairlines between them and none after the last", async () => {
    await render(<Plain layout="stack" width={360} />);
    const rows = [...document.querySelectorAll("tbody tr")];
    expect(rows.map((r) => getComputedStyle(r).borderBottomWidth)).toEqual(["1px", "0px"]);
  });
});

describe("Table overflow", () => {
  test("no fade and not focusable when nothing overflows", async () => {
    await render(<Plain width={700} />);
    expect(flags()).toEqual([false, false]);
    // Scroll Area keeps a viewport with nothing to scroll out of the tab order.
    expect(scroller().tabIndex).toBe(-1);
  });

  test("fades only the sides with more, and the native scrollbar is hidden", async () => {
    await render(<Wide />);
    const el = scroller();
    expect(flags()).toEqual([false, true]);
    expect(getComputedStyle(el).maskImage).toContain("linear-gradient");
    expect(getComputedStyle(el).scrollbarWidth).toBe("none");
    el.scrollLeft = 200;
    await expect.poll(flags).toEqual([true, true]);
    el.scrollLeft = el.scrollWidth;
    await expect.poll(flags).toEqual([true, false]);
    expect(getComputedStyle(el).maskImage).toContain("linear-gradient");
  });

  test("is focusable and named by its caption only while it overflows", async () => {
    const screen = await render(<Wide />);
    await expect.poll(() => scroller().tabIndex).toBe(0);
    expect(scroller().getAttribute("role")).toBe("region");
    await expect.element(screen.getByRole("region", { name: "Wide table" })).toBeVisible();
    await userEvent.tab();
    expect(document.activeElement).toBe(scroller());
    // Scroll Area draws the ring on its Root, over the content.
    expect(getComputedStyle(q(".ow-table__scroller"), "::after").outlineStyle).toBe("solid");
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => scroller().scrollLeft).toBeGreaterThan(0);
    await screen.rerender(<Wide columns={1} />);
    await expect.poll(() => scroller().tabIndex).toBe(-1);
    expect(scroller().getAttribute("role")).toBeNull();
  });

  test("scrolls like a Scroll Area: the scrollbar shows on hover, focus, and scroll, with no arrows", async () => {
    await render(<Wide />);
    const bar = q(".ow-table__scroller .ow-scroll-area__scrollbar");
    const shown = () => getComputedStyle(bar).opacity;
    expect(bar.getAttribute("data-orientation")).toBe("horizontal");
    expect(bar.querySelectorAll("button")).toHaveLength(0);
    await expect.poll(shown).toBe("0");
    await userEvent.hover(scroller());
    await expect.poll(shown).toBe("1");
    await userEvent.unhover(scroller());
    await expect.poll(shown).toBe("0");
    // Keyboard focus: it shows, and stays while the table has it.
    await userEvent.tab();
    expect(document.activeElement).toBe(scroller());
    await expect.poll(shown).toBe("1");
  });

  test("a sideways wheel scrolls it; a vertical one has no room here and passes through", async () => {
    await render(<Wide />);
    const el = scroller();
    await userEvent.hover(el);
    await commands.wheel(120, 0);
    await expect.poll(() => el.scrollLeft).toBeGreaterThan(0);
    const at = el.scrollLeft;
    await commands.wheel(0, 120);
    expect(el.scrollTop).toBe(0);
    expect(el.scrollLeft).toBe(at);
  });

  test("nowrap keeps each cell on one line, so a narrow card scrolls instead of squeezing", async () => {
    function Words({ nowrap }: { nowrap?: boolean }) {
      return (
        <Table.Root layout="table" nowrap={nowrap} style={{ inlineSize: 240 }} aria-label="Words">
          <Table.Body>
            <Table.Row>
              <Table.Cell>some words that would wrap</Table.Cell>
              <Table.Cell>and more words that would wrap</Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table.Root>
      );
    }
    const screen = await render(<Words />);
    const cell = () => q<HTMLElement>(".ow-table__cell");
    const wrapped = cell().getBoundingClientRect().height;
    expect(getComputedStyle(cell()).whiteSpace).toBe("normal");
    await screen.rerender(<Words nowrap />);
    expect(getComputedStyle(cell()).whiteSpace).toBe("nowrap");
    expect(cell().getBoundingClientRect().height).toBeLessThan(wrapped);
    await expect.poll(() => scroller().scrollWidth).toBeGreaterThan(scroller().clientWidth);
  });

  test("aria-label on the Root names the scroller", async () => {
    await render(
      <Table.Root layout="table" aria-label="Sizes" style={{ inlineSize: 100 }}>
        <Table.Body>
          <Table.Row>
            <Table.Cell style={{ whiteSpace: "nowrap" }}>{"x".repeat(80)}</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    );
    await expect.poll(() => scroller().getAttribute("aria-label")).toBe("Sizes");
    expect(q(".ow-table").hasAttribute("aria-label")).toBe(false);
  });
});

describe("Table theming", () => {
  test("reads the theme tokens in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    await render(<Plain />);
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      await settle();
      const card = getComputedStyle(q(".ow-table"));
      expect(card.backgroundColor, theme).toBe(resolve("background-color", "var(--ow-panel)"));
      expect(card.boxShadow, theme).toBe(resolve("box-shadow", "var(--ow-surface-shadow)"));
      expect(getComputedStyle(q("tbody td")).color, theme).toBe(resolve("color", "var(--ow-fg)"));
      expect(getComputedStyle(q("thead th")).color, theme).toBe(
        resolve("color", "var(--ow-muted)"),
      );
      expect(getComputedStyle(q("tbody td")).borderTopColor, theme).toBe(
        resolve("color", "var(--ow-line)"),
      );
      expect(getComputedStyle(q("tbody td")).backgroundColor, theme).toBe(
        resolve("background-color", "var(--ow-panel)"),
      );
    }
  });

  test("a theme token set on one table changes it alone (TK-9)", async () => {
    await render(
      <>
        <Plain style={{ "--ow-panel": "rgb(255, 0, 0)" } as CSSProperties} />
        <Plain />
      </>,
    );
    const [a, b] = [...document.querySelectorAll(".ow-table")];
    expect(getComputedStyle(a as Element).backgroundColor).toBe("rgb(255, 0, 0)");
    expect(getComputedStyle(b as Element).backgroundColor).not.toBe("rgb(255, 0, 0)");
  });

  test("keeps its separators in forced colors", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    await render(<Plain />);
    await commands.setForcedColors("active");
    await settle();
    const text = resolve("color", "CanvasText");
    expect(getComputedStyle(q("tbody td")).borderTopColor).toBe(text);
    expect(getComputedStyle(q("tbody td")).borderBottomColor).toBe(text);
    expect(getComputedStyle(q("tfoot td")).borderTopColor).toBe(text);
    expect(getComputedStyle(q(".ow-table")).outlineStyle).toBe("solid");
  });

  test("has no axe violations in light and dark, a plain, stacked, and scrolling table", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <div style={{ display: "grid", gap: 40 }}>
        <Plain caption="Props" width={700} />
        <Plain caption="Stacked" layout="stack" width={360} />
        <Wide />
      </div>,
    );
    const last = () => [...document.querySelectorAll(".ow-table__scroll")].at(-1);
    await expect.poll(() => last()?.getAttribute("tabindex")).toBe("0");
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      await settle();
      const { violations } = await axeReport(screen.container);
      expect(violations, theme).toEqual([]);
    }
  });

  test("is idle: no rAF and no animations, after a scroll too", async () => {
    await render(<Wide />);
    await settle();
    expect(await measureIdle(1500)).toEqual({ rafCalls: 0, runningAnimations: [] });
    scroller().scrollLeft = 100;
    await settle();
    expect(await measureIdle(1500)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

describe("Table rows that open", () => {
  const groups = () => [...document.querySelectorAll<HTMLElement>(".ow-table__expandable")];
  const triggers = () => [...document.querySelectorAll<HTMLButtonElement>(".ow-table__trigger")];
  const panelCells = () => [...document.querySelectorAll<HTMLElement>(".ow-table__panel-cell")];

  test("each is a row group: the row with its trigger, then a panel row across every column", async () => {
    await render(<Expanding />);
    const table = q(".ow-table__table");
    expect(groups().map((group) => group.tagName)).toEqual(["TBODY", "TBODY"]);
    expect(groups()[0]?.classList.contains("ow-table__body")).toBe(true);
    // Nothing but table parts in the table.
    expect(table.querySelectorAll(":scope > div, tbody > div, tr > div")).toHaveLength(0);
    const [first] = triggers();
    expect(first?.tagName).toBe("BUTTON");
    // Its name is the row's title, in it.
    expect(first?.hasAttribute("aria-label")).toBe(false);
    expect(first?.textContent).toBe("size");
    expect(first?.getAttribute("aria-expanded")).toBe("false");
    expect(panelCells().map((cell) => (cell as HTMLTableCellElement).colSpan)).toEqual([4, 4]);
    expect(q(".ow-table__panel-cell").textContent).toBe("");
  });

  test("the trigger opens and closes its own panel", async () => {
    const screen = await render(<Expanding />);
    const [first, second] = triggers();
    await userEvent.click(first as HTMLElement);
    expect(first?.getAttribute("aria-expanded")).toBe("true");
    expect(second?.getAttribute("aria-expanded")).toBe("false");
    const panel = q(".ow-table__panel");
    expect(first?.getAttribute("aria-controls")).toBe(panel.id);
    await expect.element(screen.getByText("About size")).toBeVisible();
    expect(screen.container.textContent).not.toContain("About disabled");
    await userEvent.click(first as HTMLElement);
    expect(first?.getAttribute("aria-expanded")).toBe("false");
    await expect.poll(() => document.querySelector(".ow-table__panel")).toBeNull();
  });

  test("open and onOpenChange work as on a Collapsible, and disabled keeps it shut", async () => {
    const onOpenChange = vi.fn();
    await render(
      <Table.Root>
        <Table.Expandable open={false} onOpenChange={onOpenChange}>
          <Table.Row>
            <Table.Cell>
              <Table.ExpandableTrigger>a</Table.ExpandableTrigger>
            </Table.Cell>
          </Table.Row>
          <Table.ExpandablePanel>More</Table.ExpandablePanel>
        </Table.Expandable>
        <Table.Expandable disabled>
          <Table.Row>
            <Table.Cell>
              <Table.ExpandableTrigger>b</Table.ExpandableTrigger>
            </Table.Cell>
          </Table.Row>
          <Table.ExpandablePanel>More</Table.ExpandablePanel>
        </Table.Expandable>
        <Table.Expandable>
          <Table.Row>
            <Table.Cell>
              <Table.ExpandableTrigger />c
            </Table.Cell>
          </Table.Row>
          <Table.ExpandablePanel>More</Table.ExpandablePanel>
        </Table.Expandable>
      </Table.Root>,
    );
    const [controlled, disabled, empty] = triggers();
    // Named "Details" when it holds no title.
    expect(empty?.getAttribute("aria-label")).toBe("Details");
    expect(controlled?.hasAttribute("aria-label")).toBe(false);
    await userEvent.click(controlled as HTMLElement);
    expect(onOpenChange.mock.calls[0]?.[0]).toBe(true);
    expect(controlled?.getAttribute("aria-expanded")).toBe("false");
    expect(disabled?.hasAttribute("data-disabled")).toBe(true);
    (disabled as HTMLButtonElement).click();
    expect(disabled?.getAttribute("aria-expanded")).toBe("false");
  });

  test("closed, the rows keep a plain table's pitch; the hairline is the panel cell's", async () => {
    await render(
      <div style={{ display: "grid", gap: 20 }}>
        <Plain />
        <Expanding />
      </div>,
    );
    const [plain, expanding] = [...document.querySelectorAll(".ow-table")] as HTMLElement[];
    const pitch = (table: HTMLElement) => {
      const rows = [...table.querySelectorAll<HTMLElement>("tbody .ow-table__row")];
      return (
        (rows[1] as HTMLElement).getBoundingClientRect().top -
        (rows[0] as HTMLElement).getBoundingClientRect().top
      );
    };
    expect(pitch(expanding as HTMLElement)).toBeCloseTo(pitch(plain as HTMLElement), 1);
    const row = q("tbody .ow-table__row", expanding);
    const cells = [...row.querySelectorAll<HTMLElement>("td")];
    expect(cells.map((cell) => getComputedStyle(cell).borderBottomWidth)).toEqual(
      Array(4).fill("0px"),
    );
    expect(panelCells().map((cell) => getComputedStyle(cell).borderBottomWidth)).toEqual([
      "1px",
      "0px",
    ]);
    expect((panelCells()[0] as HTMLElement).getBoundingClientRect().height).toBe(1);
  });

  test("open, the panel sits under its row in the sheet, with the hairline below it", async () => {
    await render(<Expanding open={[0]} />);
    const [cell] = panelCells();
    const style = getComputedStyle(cell as HTMLElement);
    expect(style.backgroundColor).toBe(resolve("background-color", "var(--ow-panel)"));
    expect(style.borderBottomWidth).toBe("1px");
    expect(style.paddingTop).toBe("0px");
    expect((cell as HTMLElement).getBoundingClientRect().height).toBeGreaterThan(20);
    const content = getComputedStyle(q(".ow-table__panel-content"));
    expect([content.paddingLeft, content.paddingBottom]).toEqual(["14px", "14px"]);
    // The panel is Collapsible's: its height moves.
    expect(q(".ow-table__panel").classList.contains("ow-collapsible__panel")).toBe(true);
    expect(getComputedStyle(q(".ow-table__panel")).transitionProperty).toContain("block-size");
    // The chevron turns up.
    expect(getComputedStyle(q(".ow-table__indicator")).getPropertyValue("--_flip").trim()).toBe(
      "1",
    );
  });

  test("a plain body before them keeps its last hairline; the last row of the last body has none", async () => {
    await render(<Expanding plainFirst />);
    const plainRow = q("tbody[data-slot=table-body] td");
    expect(getComputedStyle(plainRow).borderBottomWidth).toBe("1px");
    expect(getComputedStyle(panelCells().at(-1) as HTMLElement).borderBottomWidth).toBe("0px");
    // The sheet's curve stays on the first body only.
    expect(getComputedStyle(plainRow).borderTopWidth).toBe("1px");
    expect(getComputedStyle(q(".ow-table__expandable td")).borderTopWidth).toBe("0px");
  });

  test("the first body being one that opens still draws the sheet's curved edge", async () => {
    await render(<Expanding />);
    const first = q(".ow-table__expandable td");
    expect(getComputedStyle(first).borderTopWidth).toBe("1px");
    expect(getComputedStyle(first).borderTopLeftRadius).not.toBe("0px");
  });

  test("opening a row with wide content never changes the column widths", async () => {
    await render(
      <Expanding
        panel={
          <>
            <div style={{ inlineSize: 2000 }}>wide</div>
            {"long words ".repeat(80)}
          </>
        }
      />,
    );
    const widths = () =>
      [...document.querySelectorAll("thead th")].map((th) => th.getBoundingClientRect().width);
    const before = widths();
    await userEvent.click(triggers()[0] as HTMLElement);
    await expect.poll(() => document.querySelector(".ow-table__panel")).not.toBeNull();
    expect(widths()).toEqual(before);
  });

  test("colSpan can be given, and a heading in such a row is a row heading", async () => {
    await render(
      <Table.Root>
        <Table.Expandable>
          <Table.Row>
            <Table.Head>a</Table.Head>
            <Table.Cell>b</Table.Cell>
          </Table.Row>
          <Table.ExpandablePanel colSpan={5}>More</Table.ExpandablePanel>
        </Table.Expandable>
      </Table.Root>,
    );
    expect((q(".ow-table__panel-cell") as HTMLTableCellElement).colSpan).toBe(5);
    expect(q("th").getAttribute("scope")).toBe("row");
  });

  test("stacked, the roles are stated and the panel's row carries the hairline", async () => {
    await render(<Expanding layout="stack" width={360} open={[0]} />);
    expect(groups().map((group) => group.getAttribute("role"))).toEqual(["rowgroup", "rowgroup"]);
    const panelRows = [...document.querySelectorAll<HTMLElement>(".ow-table__panel-row")];
    expect(panelRows.map((row) => row.getAttribute("role"))).toEqual(["row", "row"]);
    expect(panelCells().map((cell) => cell.getAttribute("role"))).toEqual(["cell", "cell"]);
    const main = q(".ow-table__expandable .ow-table__row");
    expect(getComputedStyle(main).borderBottomWidth).toBe("0px");
    expect(panelRows.map((row) => getComputedStyle(row).borderBottomWidth)).toEqual(["1px", "0px"]);
    expect(getComputedStyle(panelCells()[0] as HTMLElement).borderBottomWidth).toBe("0px");
  });

  test("the whole row is the trigger's hit area: a click on any cell toggles it", async () => {
    await render(<Expanding />);
    const [first] = triggers();
    const row = q(".ow-table__expandable .ow-table__row");
    for (const cell of row.querySelectorAll<HTMLElement>("td")) {
      const box = cell.getBoundingClientRect();
      const hit = document.elementFromPoint(box.right - 4, box.bottom - 4);
      expect(hit, cell.textContent ?? "").toBe(first);
    }
    // A real click on the last cell, far from the title.
    await userEvent.click(row.querySelector("td:last-child") as HTMLElement, { force: true });
    expect(first?.getAttribute("aria-expanded")).toBe("true");
    // The panel under it is not part of the hit area.
    const panel = q(".ow-table__panel-content").getBoundingClientRect();
    expect(document.elementFromPoint(panel.left + 40, panel.top + 4)).not.toBe(first);
  });

  test("a link in another cell keeps its own click, above the hit area", async () => {
    await render(
      <Table.Root layout="table" style={{ inlineSize: 500 }}>
        <Table.Expandable>
          <Table.Row>
            <Table.Cell>
              <Table.ExpandableTrigger>a</Table.ExpandableTrigger>
            </Table.Cell>
            <Table.Cell>
              <a href="#invoice">Open</a>
            </Table.Cell>
          </Table.Row>
          <Table.ExpandablePanel>More</Table.ExpandablePanel>
        </Table.Expandable>
      </Table.Root>,
    );
    const link = q("a");
    const box = link.getBoundingClientRect();
    expect(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)).toBe(
      link,
    );
  });

  test("hovered, the row takes the hover tint; with keyboard focus the ring goes around the row", async () => {
    await render(<Expanding />);
    const [first] = triggers();
    const hitArea = () => getComputedStyle(first as HTMLElement, "::after");
    expect(hitArea().backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await userEvent.hover(q(".ow-table__expandable td:last-child"), { force: true });
    expect(hitArea().backgroundColor).toBe(resolve("background-color", "var(--ow-hover)"));
    await userEvent.unhover(q(".ow-table__expandable td:last-child"));
    (first as HTMLElement).focus();
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement).toBe(first);
    expect([hitArea().outlineStyle, hitArea().outlineWidth, hitArea().outlineOffset]).toEqual([
      "solid",
      "2px",
      "-2px",
    ]);
    expect(getComputedStyle(first as HTMLElement).outlineStyle).toBe("none");
  });

  test("the chevron sits at the row's end on its first line; the last column keeps room for it", async () => {
    await render(<Expanding />);
    const row = q(".ow-table__expandable .ow-table__row").getBoundingClientRect();
    const chevron = q(".ow-table__indicator").getBoundingClientRect();
    const title = q(".ow-table__trigger").getBoundingClientRect();
    expect([chevron.width, chevron.height]).toEqual([16, 16]);
    expect(row.right - chevron.right).toBe(12);
    expect(chevron.top + chevron.height / 2).toBeCloseTo(title.top + title.height / 2, 0);
    expect(q(".ow-table__indicator").getAttribute("aria-hidden")).toBeNull();
    expect(q(".ow-table__indicator svg").getAttribute("aria-hidden")).toBe("true");
    for (const last of document.querySelectorAll<HTMLElement>("tr > :last-child:not([colspan])")) {
      expect(getComputedStyle(last).paddingRight).toBe("38px");
    }
    // Last in its row, the panel's cell keeps its own padding.
    expect(getComputedStyle(q(".ow-table__panel-cell")).paddingRight).toBe("0px");
  });

  test("stacked, the chevron sits on the title's line and the title keeps room for it", async () => {
    await render(<Expanding layout="stack" width={360} />);
    const row = q(".ow-table__expandable .ow-table__row").getBoundingClientRect();
    const chevron = q(".ow-table__indicator").getBoundingClientRect();
    const titleCell = q(".ow-table__expandable td");
    const title = q(".ow-table__trigger").getBoundingClientRect();
    expect(row.right - chevron.right).toBe(14);
    expect(chevron.top + chevron.height / 2).toBeCloseTo(title.top + title.height / 2, 0);
    expect(getComputedStyle(titleCell).paddingRight).toBe("24px");
  });

  test("has no axe violations with a row open, in light and dark, plain and stacked", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <div style={{ display: "grid", gap: 40 }}>
        <Expanding open={[0]} />
        <Expanding open={[1]} layout="stack" width={360} />
      </div>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      await settle();
      const { violations } = await axeReport(screen.container);
      expect(violations, theme).toEqual([]);
    }
  });

  test("its parts take className, ref, and data-slot", async () => {
    const refs = {
      group: createRef<HTMLTableSectionElement>(),
      trigger: createRef<HTMLButtonElement>(),
      panel: createRef<HTMLDivElement>(),
    };
    await render(
      <Table.Root>
        <Table.Expandable ref={refs.group} className="mine" defaultOpen>
          <Table.Row>
            <Table.Cell>
              <Table.ExpandableTrigger ref={refs.trigger} className="mine">
                a
              </Table.ExpandableTrigger>
            </Table.Cell>
          </Table.Row>
          <Table.ExpandablePanel ref={refs.panel} className="mine">
            More
          </Table.ExpandablePanel>
        </Table.Expandable>
      </Table.Root>,
    );
    expect(refs.group.current?.tagName).toBe("TBODY");
    expect(refs.trigger.current?.tagName).toBe("BUTTON");
    expect(refs.panel.current?.classList.contains("ow-table__panel")).toBe(true);
    for (const ref of Object.values(refs))
      expect(ref.current?.classList.contains("mine")).toBe(true);
    const slots = [...q(".ow-table__expandable").querySelectorAll("[data-slot]")].map((el) =>
      el.getAttribute("data-slot"),
    );
    expect(q(".ow-table__expandable").getAttribute("data-slot")).toBe("table-expandable");
    expect(slots).toEqual([
      "table-row",
      "table-cell",
      "table-value",
      "table-expandable-trigger",
      "table-expandable-indicator",
      "table-panel-row",
      "table-panel-cell",
      "table-expandable-panel",
      "table-panel-content",
    ]);
  });
});

test("every part has its data-slot, and an outer part's data-slot wins", async () => {
  await render(<Plain caption="Props" />);
  const slots = [
    ...new Set(
      [...document.querySelectorAll("[data-slot]")].map((el) => el.getAttribute("data-slot")),
    ),
  ];
  expect(slots).toEqual([
    "table",
    "table-scroller",
    "scroll-area-viewport",
    "scroll-area-content",
    "table-table",
    "table-caption",
    "table-header",
    "table-row",
    "table-head",
    "table-body",
    "table-cell",
    "table-value",
    "table-footer",
  ]);
  await render(
    <Table.Root>
      <Table.Body>
        <Table.Row data-slot="mine">
          <Table.Cell>x</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table.Root>,
  );
  expect(document.querySelector("tr[data-slot='mine']")).not.toBeNull();
});

test("size sm adds a modifier class and keeps data-size", async () => {
  await render(<Plain size="sm" />);
  expect(q(".ow-table").classList.contains("ow-table--sm")).toBe(true);
  expect(q(".ow-table").getAttribute("data-size")).toBe("sm");
});

function Grouped({ layout, headless }: { layout?: "table" | "stack"; headless?: boolean }) {
  return (
    <Table.Root layout={layout} aria-label="Grouped" style={{ inlineSize: layout ? 360 : 600 }}>
      {headless ? null : (
        <Table.Header>
          <Table.Row>
            {COLUMNS.map((name) => (
              <Table.Head key={name}>{name}</Table.Head>
            ))}
          </Table.Row>
        </Table.Header>
      )}
      {[ROWS.slice(0, 1), ROWS.slice(1)].map((rows, i) => (
        <Table.Body key={rows[0]?.[0]}>
          <Table.GroupLabel>{i ? "Later" : "First"}</Table.GroupLabel>
          {rows.map((row) => (
            <Table.Row key={row[0]}>
              {row.map((value) => (
                <Table.Cell key={value}>{value}</Table.Cell>
              ))}
            </Table.Row>
          ))}
        </Table.Body>
      ))}
    </Table.Root>
  );
}

describe("Table groups", () => {
  const labels = () => [
    ...document.querySelectorAll<HTMLTableCellElement>(".ow-table__group-label"),
  ];

  test("a label is the first row of its body: one rowgroup heading across every column", async () => {
    await render(<Grouped />);
    const [first] = labels();
    expect(first?.tagName).toBe("TH");
    expect(first?.getAttribute("scope")).toBe("rowgroup");
    expect(labels().map((label) => label.colSpan)).toEqual([4, 4]);
    expect(first?.parentElement?.classList.contains("ow-table__group-row")).toBe(true);
    expect(first?.parentElement?.parentElement?.firstElementChild).toBe(first?.parentElement);
    expect(first?.getAttribute("data-slot")).toBe("table-group-label");
    expect(first?.parentElement?.getAttribute("data-slot")).toBe("table-group-row");
  });

  test("with no header, the columns are counted from the first row of cells", async () => {
    await render(<Grouped headless />);
    expect(labels().map((label) => label.colSpan)).toEqual([4, 4]);
  });

  test("it is a band of the tint on the panel, small muted text, under a hairline", async () => {
    await render(<Grouped />);
    const style = getComputedStyle(labels()[1] as HTMLElement);
    expect(style.backgroundColor).toBe(resolve("background-color", "var(--ow-panel)"));
    expect(style.backgroundImage).toContain("linear-gradient");
    expect(style.color).toBe(resolve("color", "var(--ow-muted)"));
    expect([style.fontSize, style.fontWeight]).toEqual(["12px", "500"]);
    expect([style.paddingTop, style.paddingLeft]).toEqual(["6px", "14px"]);
    expect(style.borderBottomWidth).toBe("1px");
    // The row before the second group keeps its hairline.
    const before = labels()[1]?.closest("tbody")?.previousElementSibling;
    expect(
      getComputedStyle(before?.querySelector("td:last-child") as HTMLElement).borderBottomWidth,
    ).toBe("1px");
  });

  test("first under the header, it opens the sheet: the hairline above and the curved corners", async () => {
    await render(<Grouped />);
    const style = getComputedStyle(labels()[0] as HTMLElement);
    expect(style.borderTopWidth).toBe("1px");
    expect(style.borderTopLeftRadius).toBe("12px");
    expect(style.borderTopRightRadius).toBe("12px");
    expect(getComputedStyle(labels()[1] as HTMLElement).borderTopWidth).toBe("0px");
  });

  test("stacked, a label is a block band and its roles are stated", async () => {
    await render(<Grouped layout="stack" />);
    const [first] = labels();
    expect(getComputedStyle(first as HTMLElement).display).toBe("block");
    expect(getComputedStyle(first?.parentElement as HTMLElement).display).toBe("block");
    expect(first?.getAttribute("role")).toBe("rowheader");
    expect(first?.parentElement?.getAttribute("role")).toBe("row");
    expect(getComputedStyle(first as HTMLElement).paddingTop).toBe("8px");
  });

  test("colSpan, className, ref, and render pass through", async () => {
    const ref = createRef<HTMLTableCellElement>();
    await render(
      <Table.Root>
        <Table.Body>
          <Table.GroupLabel ref={ref} className="mine" colSpan={3} id="g">
            Group
          </Table.GroupLabel>
        </Table.Body>
      </Table.Root>,
    );
    expect(ref.current?.tagName).toBe("TH");
    expect(ref.current?.colSpan).toBe(3);
    expect(ref.current?.id).toBe("g");
    expect(ref.current?.classList.contains("mine")).toBe(true);
    expect(ref.current?.classList.contains("ow-table__group-label")).toBe(true);
  });

  test("has no axe violations, in light and dark, plain and stacked", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <div style={{ display: "grid", gap: 40 }}>
        <Grouped />
        <Grouped layout="stack" />
      </div>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      await settle();
      const { violations } = await axeReport(screen.container);
      expect(violations, theme).toEqual([]);
    }
  });
});

describe("Table spans before the browser counts", () => {
  test("on the server, a group label and a panel span any table, and an explicit colSpan wins", () => {
    const html = renderToString(
      <Table.Root>
        <Table.Body>
          <Table.GroupLabel>Group</Table.GroupLabel>
          <Table.Expandable>
            <Table.Row>
              <Table.Cell>a</Table.Cell>
              <Table.Cell>b</Table.Cell>
            </Table.Row>
            <Table.ExpandablePanel>More</Table.ExpandablePanel>
          </Table.Expandable>
          <Table.GroupLabel colSpan={2}>Fixed</Table.GroupLabel>
        </Table.Body>
      </Table.Root>,
    );
    expect(html.match(/colSpan="(\d+)"/g)).toEqual([
      'colSpan="1000"',
      'colSpan="1000"',
      'colSpan="2"',
    ]);
  });

  // The span the server renders must not widen the table or move a column, table or stacked. Not
  // checked with `table-layout: fixed`: there every spanned column takes a share of the width, so
  // a table that sets it passes `colSpan`.
  test.for(["auto"] as const)(
    "a span of 1000 draws like the counted one with table-layout %s",
    async (tableLayout) => {
      const spans = [1000, COLUMNS.length];
      for (const layout of ["table", "stack"] as const) {
        await render(
          <>
            {spans.map((span) => (
              <div key={span} data-case={span} style={{ inlineSize: 420 }}>
                <Table.Root layout={layout} aria-label="Spans" style={{ inlineSize: 420 }}>
                  <Table.Header>
                    <Table.Row>
                      {COLUMNS.map((name) => (
                        <Table.Head key={name}>{name}</Table.Head>
                      ))}
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    <Table.GroupLabel colSpan={span}>Group</Table.GroupLabel>
                    {ROWS.slice(0, 2).map((row) => (
                      <Table.Row key={row[0]}>
                        {row.map((value) => (
                          <Table.Cell key={value}>{value}</Table.Cell>
                        ))}
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Root>
              </div>
            ))}
          </>,
        );
        const boxes = (span: number) => {
          const scope = q(`[data-case="${span}"]`);
          const origin = scope.getBoundingClientRect();
          const table = q(".ow-table__table", scope);
          table.style.tableLayout = tableLayout;
          const cells = scope.querySelectorAll(
            "[data-slot=table-head], [data-slot=table-cell], [data-slot=table-group-label]",
          );
          return [table, ...cells].map((el) => {
            const r = el.getBoundingClientRect();
            return [r.left - origin.left, r.top - origin.top, r.width, r.height].map(
              (n) => Math.round(n * 100) / 100,
            );
          });
        };
        expect(boxes(1000)).toEqual(boxes(COLUMNS.length));
      }
    },
  );
});

test("the scroll fade's mask leaves the caption above the card unmasked", async () => {
  await render(<Plain caption="Props" />);
  expect(getComputedStyle(q(".ow-table__scroll")).maskClip).toMatch(/^no-clip(, no-clip)*$/);
});

describe("Table groups, add rows, and selection", () => {
  function Groups(props: {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
  }) {
    return (
      <Table.Root layout="table" style={{ inlineSize: 500 }} aria-label="Tasks">
        <Table.Header>
          <Table.Row>
            <Table.Head>Task</Table.Head>
            <Table.Head>Owner</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Group {...props}>
          <Table.GroupLabel count={2}>To do</Table.GroupLabel>
          {["Plan", "Draw"].map((task) => (
            <Table.Row key={task}>
              <Table.Head>{task}</Table.Head>
              <Table.Cell>
                <a href="#ada">Ada {task}</a>
              </Table.Cell>
            </Table.Row>
          ))}
          <Table.AddRow>Add task</Table.AddRow>
        </Table.Group>
      </Table.Root>
    );
  }
  const button = () => q<HTMLButtonElement>('[data-slot="table-group-trigger"]');
  const folded = () => [...document.querySelectorAll<HTMLElement>("tbody tr:not(:first-child)")];

  test("the label is a button in the group's heading cell that names it and its rows", async () => {
    const screen = await render(<Groups />);
    const th = q('[data-slot="table-group-label"]');
    expect(th.getAttribute("scope")).toBe("rowgroup");
    expect(th.getAttribute("colspan")).toBe("2");
    await expect.element(screen.getByRole("button", { name: "To do 2" })).toBeVisible();
    expect(button().getAttribute("aria-expanded")).toBe("true");
    await expect.poll(() => button().getAttribute("aria-controls")?.split(" ").length).toBe(3);
    const ids = button().getAttribute("aria-controls")?.split(" ") ?? [];
    expect(ids.map((id) => document.getElementById(id))).toEqual(folded());
  });

  test("click, Enter, and Space fold and unfold; folded rows leave the tab order and the tree", async () => {
    const onOpenChange = vi.fn();
    const screen = await render(
      <>
        <Groups onOpenChange={onOpenChange} />
        <button type="button">After</button>
      </>,
    );
    await userEvent.click(button());
    expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything());
    expect(button().getAttribute("aria-expanded")).toBe("false");
    for (const row of folded()) {
      expect(row.inert).toBe(true);
      expect(row.hasAttribute("data-folded")).toBe(true);
    }
    finishTransitions();
    for (const row of folded()) expect(getComputedStyle(row).visibility).toBe("hidden");
    expect(screen.getByRole("link").elements()).toEqual([]);
    expect(screen.getByRole("button", { name: "Add task" }).elements()).toEqual([]);
    button().focus();
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("After");
    button().focus();
    await userEvent.keyboard("{Enter}");
    expect(onOpenChange).toHaveBeenLastCalledWith(true, expect.anything());
    await expect.poll(() => screen.getByRole("link").elements().length).toBe(2);
    await userEvent.keyboard(" ");
    expect(button().getAttribute("aria-expanded")).toBe("false");
  });

  test("defaultOpen starts folded, and open is controlled", async () => {
    const screen = await render(<Groups defaultOpen={false} />);
    expect(folded().every((row) => row.inert)).toBe(true);
    await screen.unmount();
    const onOpenChange = vi.fn();
    const next = await render(<Groups open={false} onOpenChange={onOpenChange} />);
    await userEvent.click(button());
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    expect(button().getAttribute("aria-expanded")).toBe("false");
    await next.rerender(<Groups open onOpenChange={onOpenChange} />);
    expect(button().getAttribute("aria-expanded")).toBe("true");
  });

  test("triggerProps reach the button, and preventDefault keeps the group as it is", async () => {
    const ref = createRef<HTMLButtonElement>();
    await render(
      <Table.Root>
        <Table.Group>
          <Table.GroupLabel
            triggerProps={{ ref, className: "mine", onClick: (event) => event.preventDefault() }}
          >
            To do
          </Table.GroupLabel>
        </Table.Group>
      </Table.Root>,
    );
    expect(ref.current).toBe(button());
    expect(button().classList.contains("mine")).toBe(true);
    await userEvent.click(button());
    expect(button().getAttribute("aria-expanded")).toBe("true");
  });

  test("in a Body the label stays text, with its count", async () => {
    await render(
      <Table.Root>
        <Table.Body>
          <Table.GroupLabel count={3}>Staff</Table.GroupLabel>
        </Table.Body>
      </Table.Root>,
    );
    expect(document.querySelector("button")).toBeNull();
    expect(q('[data-slot="table-group-label"]').textContent).toBe("Staff 3");
  });

  test("the add row takes onClick and a colSpan; className, style, ref on the row", async () => {
    const onClick = vi.fn();
    const ref = createRef<HTMLTableRowElement>();
    const buttonRef = createRef<HTMLButtonElement>();
    const screen = await render(
      <Table.Root layout="table">
        <Table.Body>
          <Table.Row>
            <Table.Cell>a</Table.Cell>
            <Table.Cell>b</Table.Cell>
            <Table.Cell>c</Table.Cell>
          </Table.Row>
          <Table.AddRow
            ref={ref}
            className="mine"
            style={{ opacity: 0.9 }}
            onClick={onClick}
            triggerProps={{ ref: buttonRef, className: "mine-button" }}
          />
          <Table.AddRow
            colSpan={2}
            icon={null}
            render={<tr data-own="" />}
            // biome-ignore lint/a11y/useAnchorContent: the row's children are the link's content
            triggerProps={{ render: <a href="#new" /> }}
          >
            New page
          </Table.AddRow>
        </Table.Body>
      </Table.Root>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Add row" }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(ref.current?.tagName).toBe("TR");
    expect(ref.current?.classList.contains("mine")).toBe(true);
    expect(ref.current?.style.opacity).toBe("0.9");
    expect(buttonRef.current?.type).toBe("button");
    expect(buttonRef.current?.classList.contains("mine-button")).toBe(true);
    expect(buttonRef.current?.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(q("tr[data-own] [data-slot=table-add-cell]").getAttribute("colspan")).toBe("2");
    const link = screen.getByRole("link", { name: "New page" }).element();
    expect(link.hasAttribute("type")).toBe(false);
    expect(link.querySelector("svg")).toBeNull();
  });

  test("a selected row is tinted with the accent; forced colors give it an edge", async () => {
    await render(
      <Table.Root layout="table">
        <Table.Body>
          <Table.Row selected>
            <Table.Cell>a</Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell>b</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    );
    const [a, b] = [...document.querySelectorAll("td")] as Element[] as [Element, Element];
    expect(a.parentElement?.hasAttribute("data-selected")).toBe(true);
    expect(getComputedStyle(a).backgroundImage).toContain("linear-gradient");
    expect(getComputedStyle(b).backgroundImage).toBe("none");
    await commands.setForcedColors("active");
    onTestFinished(() => commands.setForcedColors("none"));
    expect(getComputedStyle(a).borderLeftWidth).toBe("3px");
    expect(getComputedStyle(b).borderLeftWidth).toBe("0px");
  });

  test("a row action covers its row, and the row's checkbox stays its own target", async () => {
    const onClick = vi.fn();
    const onChange = vi.fn();
    const screen = await render(
      <Table.Root layout="table" style={{ inlineSize: 500 }}>
        <Table.Body>
          <Table.Row>
            <Table.Cell fit>
              <input type="checkbox" aria-label="Select" onChange={onChange} />
            </Table.Cell>
            <Table.Cell>
              <Table.RowAction onClick={onClick}>Ship it</Table.RowAction>
            </Table.Cell>
            <Table.Cell>
              <span data-testid="far">Ada</span>
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    );
    const action = screen.getByRole("button", { name: "Ship it" });
    const far = q('[data-testid="far"]').getBoundingClientRect();
    const hit = document.elementFromPoint(far.left + far.width / 2, far.top + far.height / 2);
    expect(hit).toBe(action.element());
    const box = q("input").getBoundingClientRect();
    expect(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)).toBe(
      q("input"),
    );
    await userEvent.click(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenCalledOnce();
    expect(onClick).not.toHaveBeenCalled();
    await userEvent.click(action);
    expect(onClick).toHaveBeenCalledOnce();
  });

  test("renders on the server, and axe finds nothing, light and dark", async () => {
    const error = vi.spyOn(console, "error");
    expect(renderToString(<Groups defaultOpen={false} />)).toContain("table-group-trigger");
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(<Groups />);
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      await settle();
      const { violations } = await axeReport(screen.container);
      expect(violations, theme).toEqual([]);
    }
  });

  test("nothing runs at rest", async () => {
    await render(<Groups />);
    await settle();
    expect(await measureIdle(500)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

/** Ends every running transition, so no test waits for one to be drawn. */
function finishTransitions() {
  for (const animation of document.getAnimations()) {
    if (animation instanceof CSSTransition) animation.finish();
  }
}

describe("Table groups and selection, edge cases", () => {
  const trigger = () => q<HTMLButtonElement>('[data-slot="table-group-trigger"]');

  test("a column added later widens spanning cells that did not render again", async () => {
    const label = <Table.GroupLabel>To do</Table.GroupLabel>;
    const add = <Table.AddRow>Add task</Table.AddRow>;
    function Columns({ names }: { names: string[] }) {
      return (
        <Table.Root layout="table">
          <Table.Header>
            <Table.Row>
              {names.map((name) => (
                <Table.Head key={name}>{name}</Table.Head>
              ))}
            </Table.Row>
          </Table.Header>
          <Table.Group>
            {label}
            {add}
          </Table.Group>
        </Table.Root>
      );
    }
    const spans = () =>
      [q('[data-slot="table-group-label"]'), q('[data-slot="table-add-cell"]')].map((cell) =>
        cell.getAttribute("colspan"),
      );
    const screen = await render(<Columns names={["a", "b"]} />);
    expect(spans()).toEqual(["2", "2"]);
    await screen.rerender(<Columns names={["a", "b", "c"]} />);
    await expect.poll(spans).toEqual(["3", "3"]);
    await screen.rerender(<Columns names={["a"]} />);
    await expect.poll(spans).toEqual(["1", "1"]);
  });

  test("stacked, a fit heading stays in sight as a bar, and only it", async () => {
    await render(
      <Table.Root layout="stack" style={{ inlineSize: 340 }} aria-label="Tasks">
        <Table.Header>
          <Table.Row>
            <Table.Head fit>
              <input type="checkbox" aria-label="Select all" />
            </Table.Head>
            <Table.Head>Task</Table.Head>
            <Table.Head>Owner</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell fit>
              <input type="checkbox" aria-label="Select" />
            </Table.Cell>
            <Table.Cell>Ship it</Table.Cell>
            <Table.Cell>Ada</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    );
    const all = q('[aria-label="Select all"]');
    const box = all.getBoundingClientRect();
    expect(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)).toBe(all);
    const header = q("thead").getBoundingClientRect();
    expect(header.height).toBeGreaterThan(box.height);
    expect(header.height).toBeLessThan(60);
    // It lines up with the rows' checkboxes, above them.
    const row = q('[aria-label="Select"]').getBoundingClientRect();
    expect(Math.abs(box.left - row.left)).toBeLessThanOrEqual(0.5);
    expect(header.bottom).toBeLessThanOrEqual(q("tbody").getBoundingClientRect().top + 0.5);
    // The other headings stay for screen readers only.
    for (const th of [...document.querySelectorAll("thead th:not([data-fit])")]) {
      expect(th.getBoundingClientRect().width).toBeLessThanOrEqual(1);
      expect(getComputedStyle(th).clipPath).toBe("inset(50%)");
    }
  });

  test("in a Group, the add button is described by the group's label, and keeps its own", async () => {
    await render(
      <Table.Root>
        <Table.Group>
          <Table.GroupLabel count={2}>To do</Table.GroupLabel>
          <Table.AddRow triggerProps={{ "aria-describedby": "hint" }} />
        </Table.Group>
        <Table.Group>
          <Table.GroupLabel>Done</Table.GroupLabel>
          <Table.AddRow />
        </Table.Group>
      </Table.Root>,
    );
    const described = [...document.querySelectorAll('[data-slot="table-add-button"]')].map((el) =>
      (el.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent ?? id),
    );
    expect(described).toEqual([["To do", "hint"], ["Done"]]);
  });

  test("a controlled fold with focus in the rows moves it to the group's button", async () => {
    function Group({ open }: { open: boolean }) {
      return (
        <Table.Root>
          <Table.Group open={open}>
            <Table.GroupLabel>To do</Table.GroupLabel>
            <Table.Row>
              <Table.Cell>
                <a href="#ada">Ada</a>
              </Table.Cell>
            </Table.Row>
          </Table.Group>
        </Table.Root>
      );
    }
    const screen = await render(<Group open />);
    q("a").focus();
    await screen.rerender(<Group open={false} />);
    expect(document.activeElement).toBe(trigger());
    // Focus that had left the rows stays where it is.
    await screen.rerender(<Group open />);
    q("a").focus();
    q("a").blur();
    await screen.rerender(<Group open={false} />);
    expect(document.activeElement).toBe(document.body);
  });

  test("a table inside a grouped cell does not join the group", async () => {
    await render(
      <Table.Root>
        <Table.Group defaultOpen={false}>
          <Table.GroupLabel>Outer</Table.GroupLabel>
          <Table.Row>
            <Table.Cell>
              <Table.Root>
                <Table.Body>
                  <Table.Row data-inner="">
                    <Table.Cell>in</Table.Cell>
                  </Table.Row>
                  <Table.GroupLabel>Inner</Table.GroupLabel>
                </Table.Body>
              </Table.Root>
            </Table.Cell>
          </Table.Row>
        </Table.Group>
      </Table.Root>,
    );
    const inner = q("[data-inner]");
    expect(inner.hasAttribute("data-folded")).toBe(false);
    expect(inner.querySelector('[data-slot="table-fold"]')).toBeNull();
    expect(inner.closest("table")?.querySelector("button")).toBeNull();
  });

  test("a row that mounts does not render the other rows' cells again", async () => {
    let renders = 0;
    const first = (
      <Table.Row>
        <Table.Cell
          render={(props) => {
            renders++;
            return <td {...props} />;
          }}
        >
          a
        </Table.Cell>
      </Table.Row>
    );
    function Rows({ more }: { more: boolean }) {
      return (
        <Table.Root layout="table">
          <Table.Group>
            <Table.GroupLabel>To do</Table.GroupLabel>
            {first}
            {more ? (
              <Table.Row>
                <Table.Cell>b</Table.Cell>
              </Table.Row>
            ) : null}
          </Table.Group>
        </Table.Root>
      );
    }
    const screen = await render(<Rows more={false} />);
    await settle();
    const before = renders;
    await screen.rerender(<Rows more />);
    await settle();
    await screen.rerender(<Rows more={false} />);
    await settle();
    expect(renders).toBe(before);
  });

  test("onOpenChange gets event details, and cancel keeps the group open", async () => {
    const onOpenChange = vi.fn((_open: boolean, details: { cancel: () => void }) =>
      details.cancel(),
    );
    await render(
      <Table.Root>
        <Table.Group onOpenChange={onOpenChange}>
          <Table.GroupLabel>To do</Table.GroupLabel>
        </Table.Group>
      </Table.Root>,
    );
    await userEvent.click(trigger());
    // Read one by one: a failed match would print the event and the button.
    const [open, details] = onOpenChange.mock.calls[0] as unknown as [
      boolean,
      { reason: string; isCanceled: boolean; trigger: Element; event: Event },
    ];
    expect(open).toBe(false);
    expect(details.reason).toBe("trigger-press");
    expect(details.isCanceled).toBe(true);
    expect(details.trigger === trigger()).toBe(true);
    expect(details.event.type).toBe("click");
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
  });

  test("the group and its label have data-slots, and the button takes render", async () => {
    await render(
      <Table.Root>
        <Table.Group>
          <Table.GroupLabel triggerProps={{ render: <button type="button" data-own="" /> }}>
            To do
          </Table.GroupLabel>
        </Table.Group>
      </Table.Root>,
    );
    expect(q("tbody").getAttribute("data-slot")).toBe("table-group");
    expect(q('[data-slot="table-group-text"]').textContent).toBe("To do");
    expect(trigger().hasAttribute("data-own")).toBe(true);
    expect(trigger().querySelector('[data-slot="table-group-chevron"]')).not.toBeNull();
    await userEvent.click(trigger());
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
  });

  test("stacked, a fit cell wraps and keeps its own width", async () => {
    await render(
      <Table.Root layout="stack" style={{ inlineSize: 300 }}>
        <Table.Body>
          <Table.Row>
            <Table.Cell>Title</Table.Cell>
            <Table.Cell fit>{"a long value that has to wrap ".repeat(3)}</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    );
    const cell = q("td[data-fit]");
    expect(getComputedStyle(cell).whiteSpace).toBe("normal");
    expect(cell.getBoundingClientRect().width).toBeGreaterThan(200);
    expect(q(".ow-table__scroll").scrollWidth).toBeLessThanOrEqual(300);
  });

  test("a disabled RowAction has no pointer and no hover tint", async () => {
    await render(
      <Table.Root layout="table">
        <Table.Body>
          <Table.Row>
            <Table.Cell>
              <Table.RowAction disabled>Off</Table.RowAction>
            </Table.Cell>
          </Table.Row>
          <Table.Row>
            <Table.Cell>
              <Table.RowAction aria-disabled="true">Also off</Table.RowAction>
            </Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>,
    );
    for (const action of document.querySelectorAll<HTMLElement>('[data-slot="table-row-action"]')) {
      await userEvent.hover(action, { force: true });
      expect(getComputedStyle(action).cursor).toBe("default");
      expect(getComputedStyle(action, "::after").cursor).toBe("default");
      expect(getComputedStyle(action, "::after").backgroundColor).toBe("rgba(0, 0, 0, 0)");
    }
  });
});
