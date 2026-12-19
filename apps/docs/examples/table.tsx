"use client";

import { Pagination, paginationRange, Select } from "owsem-ui/base";
import { Table } from "owsem-ui/owsem";
import { type CSSProperties, type ReactNode, useState } from "react";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    caption: "Tagihan terbaru",
    columns: ["Tagihan", "Status", "Metode", "Jumlah"],
    paid: "Lunas",
    pending: "Menunggu",
    unpaid: "Belum dibayar",
    card: "Kartu",
    transfer: "Transfer",
    total: "Total",
    wide: [
      "Tagihan",
      "Pelanggan",
      "Status",
      "Metode",
      "Dibuat",
      "Jatuh tempo",
      "Mata uang",
      "Jumlah",
    ],
    customer: ["Mutiara Hasan", "Raka Putra", "Dewi Lestari"],
    created: "2 Nov",
    due: "16 Nov",
    currency: "USD",
  },
  en: {
    caption: "Recent invoices",
    columns: ["Invoice", "Status", "Method", "Amount"],
    paid: "Paid",
    pending: "Pending",
    unpaid: "Unpaid",
    card: "Card",
    transfer: "Transfer",
    total: "Total",
    wide: ["Invoice", "Customer", "Status", "Method", "Created", "Due", "Currency", "Amount"],
    customer: ["Maya Hassan", "Ray Porter", "Dee Lester"],
    created: "Nov 2",
    due: "Nov 16",
    currency: "USD",
  },
} satisfies Record<Lang, Record<string, string | string[]>>;

/** What a row that opens shows, and the pager's words. */
const MORE = {
  id: {
    groups: ["November 2026", "Oktober 2026"],
    customer: "Pelanggan",
    due: "Jatuh tempo",
    items: "Item",
    lines: ["Hosting 1 tahun, domain .id", "SSL Wildcard", "VPS 4 GB, 3 bulan"],
    pages: "Halaman",
    previous: "Sebelumnya",
    next: "Berikutnya",
    rows: "Baris per halaman",
    range: (from: number, to: number, total: number) => `${from}–${to} dari ${total}`,
  },
  en: {
    groups: ["November 2026", "October 2026"],
    customer: "Customer",
    due: "Due",
    items: "Items",
    lines: ["Hosting for 1 year, a .com domain", "Wildcard SSL", "4 GB VPS, 3 months"],
    pages: "Pagination",
    previous: "Previous",
    next: "Next",
    rows: "Rows per page",
    range: (from: number, to: number, total: number) => `${from}–${to} of ${total}`,
  },
} satisfies Record<Lang, Record<string, unknown>>;

/** The invoices: id, status, method, amount. */
const rows = (lang: Lang): string[][] => {
  const t = TEXT[lang];
  return [
    ["INV-001", t.paid, t.card, "$250.00"],
    ["INV-002", t.pending, t.transfer, "$150.00"],
    ["INV-003", t.unpaid, t.card, "$350.00"],
    ["INV-004", t.paid, t.transfer, "$450.00"],
  ];
};

/** Rows of the wide table: the same invoices with more columns. */
const wideRows = (lang: Lang): string[][] => {
  const t = TEXT[lang];
  return rows(lang)
    .slice(0, 3)
    .map(([id, status, method, amount], i) => [
      id as string,
      t.customer[i] as string,
      status as string,
      method as string,
      t.created,
      t.due,
      t.currency,
      amount as string,
    ]);
};

/** Many invoices, for the pages. */
const TOTAL = 23;
const PAGE_SIZES = [5, 10, 20] as const;
const manyRows = (lang: Lang): string[][] => {
  const t = TEXT[lang];
  const status = [t.paid, t.pending, t.unpaid];
  return Array.from({ length: TOTAL }, (_, i) => [
    `INV-${String(i + 1).padStart(3, "0")}`,
    status[i % 3] as string,
    i % 2 ? t.transfer : t.card,
    `$${(100 + ((i * 70) % 450)).toFixed(2)}`,
  ]);
};

const WIDTH: CSSProperties = { inlineSize: 560 };
const NARROW: CSSProperties = { inlineSize: 340 };

function Grid({
  head,
  body,
  foot,
  ...props
}: {
  head: string[];
  body: string[][];
  foot?: string[];
  caption?: ReactNode;
  size?: "default" | "sm";
  layout?: "table" | "stack" | "auto";
  nowrap?: boolean;
  label?: string;
  style?: CSSProperties;
}) {
  const { caption, label, ...root } = props;
  return (
    <Table.Root {...root} aria-label={label}>
      {caption ? <Table.Caption>{caption}</Table.Caption> : null}
      <Table.Header>
        <Table.Row>
          {head.map((name) => (
            <Table.Head key={name}>{name}</Table.Head>
          ))}
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {body.map((row) => (
          <Table.Row key={row[0]}>
            {row.map((value) => (
              <Table.Cell key={value}>{value}</Table.Cell>
            ))}
          </Table.Row>
        ))}
      </Table.Body>
      {foot ? (
        <Table.Footer>
          <Table.Row>
            {foot.map((value, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: a fixed row
              <Table.Cell key={i}>{value}</Table.Cell>
            ))}
          </Table.Row>
        </Table.Footer>
      ) : null}
    </Table.Root>
  );
}

/** Rows that open: each a row group with its trigger in the title cell and its details under it. */
function Expanding({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const more = MORE[lang];
  return (
    <Table.Root style={WIDTH} aria-label={t.caption}>
      <Table.Header>
        <Table.Row>
          {t.columns.map((name) => (
            <Table.Head key={name}>{name}</Table.Head>
          ))}
        </Table.Row>
      </Table.Header>
      {rows(lang)
        .slice(0, 3)
        .map(([id, ...rest], i) => (
          <Table.Expandable key={id} defaultOpen={i === 0}>
            <Table.Row>
              <Table.Cell>
                <Table.ExpandableTrigger>{id}</Table.ExpandableTrigger>
              </Table.Cell>
              {rest.map((value) => (
                <Table.Cell key={value}>{value}</Table.Cell>
              ))}
            </Table.Row>
            <Table.ExpandablePanel colSpan={4}>
              <dl className="demo-table-details">
                <dt>{more.customer}</dt>
                <dd>{t.customer[i]}</dd>
                <dt>{more.due}</dt>
                <dd>{t.due}</dd>
                <dt>{more.items}</dt>
                <dd>{more.lines[i]}</dd>
              </dl>
            </Table.ExpandablePanel>
          </Table.Expandable>
        ))}
    </Table.Root>
  );
}

/** Invoices by month: a Body to a month, its label first. */
function Grouped({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const more = MORE[lang];
  const all = rows(lang);
  const months = [all.slice(2).reverse(), all.slice(0, 2).reverse()];
  return (
    <Table.Root style={WIDTH} aria-label={t.caption}>
      <Table.Header>
        <Table.Row>
          {t.columns.map((name) => (
            <Table.Head key={name}>{name}</Table.Head>
          ))}
        </Table.Row>
      </Table.Header>
      {months.map((month, i) => (
        <Table.Body key={more.groups[i]}>
          <Table.GroupLabel>{more.groups[i]}</Table.GroupLabel>
          {month.map((row) => (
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

/** Every part in one table, for Inspect: a row that is open, a group of one row, then the total. */
function Specimen({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const more = MORE[lang];
  const [first, second] = rows(lang) as [string[], string[]];
  const [id, ...rest] = second;
  return (
    <Table.Root layout="table" style={{ inlineSize: 440 }}>
      <Table.Caption>{t.caption}</Table.Caption>
      <Table.Header>
        <Table.Row>
          {t.columns.map((name) => (
            <Table.Head key={name}>{name}</Table.Head>
          ))}
        </Table.Row>
      </Table.Header>
      <Table.Expandable defaultOpen>
        <Table.Row>
          <Table.Cell>
            <Table.ExpandableTrigger>{id}</Table.ExpandableTrigger>
          </Table.Cell>
          {rest.map((value) => (
            <Table.Cell key={value}>{value}</Table.Cell>
          ))}
        </Table.Row>
        <Table.ExpandablePanel colSpan={4}>
          <dl className="demo-table-details">
            <dt>{more.customer}</dt>
            <dd>{t.customer[1]}</dd>
          </dl>
        </Table.ExpandablePanel>
      </Table.Expandable>
      <Table.Body>
        <Table.GroupLabel>{more.groups[1]}</Table.GroupLabel>
        <Table.Row>
          {first.map((value) => (
            <Table.Cell key={value}>{value}</Table.Cell>
          ))}
        </Table.Row>
      </Table.Body>
      <Table.Footer>
        <Table.Row>
          {[t.total, "", "", "$400.00"].map((value, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed row
            <Table.Cell key={i}>{value}</Table.Cell>
          ))}
        </Table.Row>
      </Table.Footer>
    </Table.Root>
  );
}

/** A table a page at a time: its footer has the range, the rows per page, and the pages. */
function Paged({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const more = MORE[lang];
  const [pageSize, setPageSize] = useState(5);
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(TOTAL / pageSize);
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, TOTAL);
  const button = <button type="button" />;
  return (
    <Table.Root style={WIDTH} aria-label={t.caption}>
      <Table.Header>
        <Table.Row>
          {t.columns.map((name) => (
            <Table.Head key={name}>{name}</Table.Head>
          ))}
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {manyRows(lang)
          .slice(from - 1, to)
          .map((row) => (
            <Table.Row key={row[0]}>
              {row.map((value) => (
                <Table.Cell key={value}>{value}</Table.Cell>
              ))}
            </Table.Row>
          ))}
      </Table.Body>
      <Table.Footer>
        <Table.Row>
          <Table.Cell colSpan={4}>
            <span className="demo-table-pager">
              <span className="demo-pagination-range">{more.range(from, to, TOTAL)}</span>
              <span className="demo-pagination-rows">
                <span aria-hidden="true">{more.rows}</span>
                <Select.Root
                  size="sm"
                  value={String(pageSize)}
                  onValueChange={(value) => {
                    if (value === null) return;
                    setPageSize(Number(value));
                    setPage(1);
                  }}
                >
                  <Select.Trigger aria-label={more.rows} className="demo-pagination-size" />
                  <Select.Popup>
                    {PAGE_SIZES.map((size) => (
                      <Select.Item key={size} value={String(size)}>
                        {size}
                      </Select.Item>
                    ))}
                  </Select.Popup>
                </Select.Root>
              </span>
              <Pagination.Root aria-label={more.pages} size="sm">
                <Pagination.List>
                  <Pagination.Item>
                    <Pagination.Previous
                      render={button}
                      label={more.previous}
                      iconOnly
                      disabled={page <= 1}
                      onClick={() => setPage(page - 1)}
                    />
                  </Pagination.Item>
                  {paginationRange({ page, pageCount }).map((item, i) =>
                    item === "ellipsis" ? (
                      // biome-ignore lint/suspicious/noArrayIndexKey: an ellipsis has only its place
                      <Pagination.Item key={`ellipsis-${i}`}>
                        <Pagination.Ellipsis />
                      </Pagination.Item>
                    ) : (
                      <Pagination.Item key={item}>
                        <Pagination.Link
                          render={button}
                          current={item === page}
                          onClick={() => setPage(item)}
                        >
                          {item}
                        </Pagination.Link>
                      </Pagination.Item>
                    ),
                  )}
                  <Pagination.Item>
                    <Pagination.Next
                      render={button}
                      label={more.next}
                      iconOnly
                      disabled={page >= pageCount}
                      onClick={() => setPage(page + 1)}
                    />
                  </Pagination.Item>
                </Pagination.List>
              </Pagination.Root>
            </span>
          </Table.Cell>
        </Table.Row>
      </Table.Footer>
    </Table.Root>
  );
}

/** Any other setup comes from the owsem CLI, which copies the component into the project. */
const importLine = (setup: TokenSetup) =>
  `import { Table } from "${isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/table"}";`;

const cells = (tag: "Head" | "Cell", values: string[]) =>
  `  ${values.map((value) => `<Table.${tag}>${value}</Table.${tag}>`).join("")}`;

const headerLines = (head: string[]) => [
  "<Table.Header>",
  "  <Table.Row>",
  `  ${cells("Head", head)}`,
  "  </Table.Row>",
  "</Table.Header>",
];

const bodyLines = (body: string[][]) => [
  "<Table.Body>",
  ...body.flatMap((row) => ["  <Table.Row>", `  ${cells("Cell", row)}`, "  </Table.Row>"]),
  "</Table.Body>",
];

const indent = (lines: string[]) => lines.map((line) => `  ${line}`);

/** An object literal on one line, for the data a sample shows. */
const literal = (value: Record<string, string>) =>
  `{ ${Object.entries(value)
    .map(([key, text]) => `${key}: ${JSON.stringify(text)}`)
    .join(", ")} }`;

const invoice = ([id, status, method, amount]: string[]) => ({
  id: id as string,
  status: status as string,
  method: method as string,
  amount: amount as string,
});

export const tableDefinition = defineComponent({
  item: "table",
  imports: ["Table"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Kartu dengan baris judul yang tenang, body berupa lembaran yang sudut atasnya melengkung di bawahnya, dan garis tipis di antara baris; tanpa garis vertikal.",
        en: "A card with a quiet heading row, the body a sheet whose top corners curve under it, and hairlines between rows, with no vertical lines.",
      },
      uses: ["Table"],
      demo: (lang) => (
        <Grid
          style={WIDTH}
          head={TEXT[lang].columns}
          body={rows(lang)}
          label={TEXT[lang].caption}
        />
      ),
      code: (setup, lang) => [
        exampleFile(
          "Invoices",
          [importLine(setup)],
          [
            "<Table.Root>",
            ...indent(headerLines(TEXT[lang].columns)),
            ...indent(bodyLines(rows(lang))),
            "</Table.Root>",
          ],
        ),
      ],
    },
    {
      id: "caption",
      title: { id: "Dengan caption", en: "With caption" },
      description: {
        id: "Caption menjadi judul kecil di atas kartu dan menamai tabel; Footer menutup dengan total.",
        en: "The Caption is a small title above the card and names the table; the Footer closes with a total.",
      },
      uses: ["Table"],
      demo: (lang) => (
        <Grid
          style={WIDTH}
          caption={TEXT[lang].caption}
          head={TEXT[lang].columns}
          body={rows(lang).slice(0, 3)}
          foot={[TEXT[lang].total, "", "", "$750.00"]}
        />
      ),
      code: (setup, lang) => [
        exampleFile(
          "Invoices",
          [importLine(setup)],
          [
            "<Table.Root>",
            `  <Table.Caption>${TEXT[lang].caption}</Table.Caption>`,
            ...indent(headerLines(TEXT[lang].columns)),
            ...indent(bodyLines(rows(lang).slice(0, 3))),
            "  <Table.Footer>",
            "    <Table.Row>",
            `    ${cells("Cell", [TEXT[lang].total, "", "", "$750.00"])}`,
            "    </Table.Row>",
            "  </Table.Footer>",
            "</Table.Root>",
          ],
        ),
      ],
    },
    {
      id: "sizes",
      title: { id: "Ukuran", en: "Sizes" },
      description: {
        id: 'size="sm" merapatkan sel untuk tabel yang padat.',
        en: 'size="sm" tightens the cells for a dense table.',
      },
      uses: ["Table"],
      demo: (lang) => (
        <div style={{ ...WIDTH, display: "grid" }}>
          <Grid
            caption="default"
            head={TEXT[lang].columns}
            body={rows(lang).slice(0, 2)}
            label="default"
          />
          <Grid
            caption="sm"
            size="sm"
            head={TEXT[lang].columns}
            body={rows(lang).slice(0, 2)}
            label="sm"
          />
        </div>
      ),
      code: (setup, lang) => [
        exampleFile(
          "Sizes",
          [importLine(setup)],
          [
            '<Table.Root size="sm">',
            ...indent(headerLines(TEXT[lang].columns)),
            ...indent(bodyLines(rows(lang).slice(0, 2))),
            "</Table.Root>",
          ],
        ),
      ],
    },
    {
      id: "stacked",
      title: { id: "Bertumpuk", en: "Stacked" },
      description: {
        id: "Di bawah 480 px lebar Root, tiap baris menjadi blok: sel pertama judulnya, sel lain diawali judul kolomnya.",
        en: "Under 480 px of Root width each row becomes a block: the first cell is its title and the others lead with their column's heading.",
      },
      uses: ["Table"],
      demo: (lang) => (
        <Grid
          style={NARROW}
          head={TEXT[lang].columns}
          body={rows(lang).slice(0, 3)}
          label={TEXT[lang].caption}
        />
      ),
      code: (setup, lang) => [
        exampleFile(
          "Invoices",
          [importLine(setup)],
          [
            '{/* layout="stack" stacks at any width; the default, "auto", stacks under 480px. */}',
            '<Table.Root layout="stack">',
            ...indent(headerLines(TEXT[lang].columns)),
            ...indent(bodyLines(rows(lang).slice(0, 3))),
            "</Table.Root>",
          ],
        ),
      ],
    },
    {
      id: "scrolling",
      title: { id: "Menggulir", en: "Scrolling" },
      description: {
        id: 'Dengan layout="table", tabel lebar menggulir di dalam kartu, dan nowrap menjaga tiap sel dalam satu baris. Scrollbar tipis muncul saat hover, fokus, atau menggulir; tepinya memudar di sisi yang masih ada isinya.',
        en: 'With layout="table", a wide table scrolls inside the card, and nowrap keeps each cell on one line. A thin scrollbar shows on hover, focus, or scroll; the edges fade on the sides with more.',
      },
      uses: ["Table"],
      demo: (lang) => (
        <Grid
          style={NARROW}
          layout="table"
          nowrap
          head={TEXT[lang].wide}
          body={wideRows(lang)}
          label={TEXT[lang].caption}
        />
      ),
      code: (setup, lang) => [
        exampleFile(
          "Invoices",
          [importLine(setup)],
          [
            `<Table.Root layout="table" nowrap aria-label="${TEXT[lang].caption}">`,
            ...indent(headerLines(TEXT[lang].wide)),
            ...indent(bodyLines(wideRows(lang))),
            "</Table.Root>",
          ],
        ),
      ],
    },
    {
      id: "expandable",
      title: { id: "Baris yang terbuka", en: "Rows that open" },
      description: {
        id: "Tiap baris menjadi Expandable. ExpandableTrigger membungkus judul baris, dan klik di mana pun pada baris membuka ExpandablePanel di bawahnya, selebar semua kolom; chevron di ujung baris berbalik ke atas. Tertutup, jarak baris sama dengan baris biasa; terbuka, garis tipisnya pindah ke bawah rinciannya.",
        en: "Each row is an Expandable. The ExpandableTrigger wraps the row's title, and a click anywhere on the row opens the ExpandablePanel under it, across every column; the chevron at the row's end turns up. Closed, the rows keep a plain row's pitch; open, the hairline moves below the details.",
      },
      uses: ["Table"],
      demo: (lang) => <Expanding lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        const more = MORE[lang];
        return [
          exampleFile(
            "Invoices",
            [importLine(setup)],
            [
              `<Table.Root aria-label="${t.caption}">`,
              ...indent(headerLines(t.columns)),
              "  {invoices.map((invoice) => (",
              "    <Table.Expandable key={invoice.id}>",
              "      <Table.Row>",
              "        <Table.Cell>",
              "          <Table.ExpandableTrigger>{invoice.id}</Table.ExpandableTrigger>",
              "        </Table.Cell>",
              "        <Table.Cell>{invoice.status}</Table.Cell>",
              "        <Table.Cell>{invoice.method}</Table.Cell>",
              "        <Table.Cell>{invoice.amount}</Table.Cell>",
              "      </Table.Row>",
              "      {/* Its columns; without it they are counted once the page runs. */}",
              "      <Table.ExpandablePanel colSpan={4}>",
              "        <dl>",
              `          <dt>${more.customer}</dt>`,
              "          <dd>{invoice.customer}</dd>",
              `          <dt>${more.due}</dt>`,
              "          <dd>{invoice.due}</dd>",
              "        </dl>",
              "      </Table.ExpandablePanel>",
              "    </Table.Expandable>",
              "  ))}",
              "</Table.Root>",
            ],
            [],
            [
              "const invoices = [",
              ...rows(lang)
                .slice(0, 3)
                .map(
                  (row, i) =>
                    `  ${literal({ ...invoice(row), customer: t.customer[i] as string, due: t.due })},`,
                ),
              "];",
            ],
          ),
        ];
      },
    },
    {
      id: "groups",
      title: { id: "Baris berkelompok", en: "Grouped rows" },
      description: {
        id: 'Satu Body untuk tiap kelompok, dengan GroupLabel sebagai baris pertamanya: pita tint selebar semua kolom, sebuah th dengan scope="rowgroup" sehingga tiap sel di kelompok itu dibacakan bersamanya.',
        en: 'A Body to each group, with a GroupLabel as its first row: a band of the tint across every column, a th with scope="rowgroup" so each cell of the group is read with it.',
      },
      uses: ["Table"],
      demo: (lang) => <Grouped lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Invoices",
            [importLine(setup)],
            [
              `<Table.Root aria-label="${t.caption}">`,
              ...indent(headerLines(t.columns)),
              "  {months.map((month) => (",
              "    <Table.Body key={month.name}>",
              "      <Table.GroupLabel>{month.name}</Table.GroupLabel>",
              "      {month.invoices.map((invoice) => (",
              "        <Table.Row key={invoice.id}>",
              "          <Table.Cell>{invoice.id}</Table.Cell>",
              "          <Table.Cell>{invoice.status}</Table.Cell>",
              "          <Table.Cell>{invoice.method}</Table.Cell>",
              "          <Table.Cell>{invoice.amount}</Table.Cell>",
              "        </Table.Row>",
              "      ))}",
              "    </Table.Body>",
              "  ))}",
              "</Table.Root>",
            ],
            [],
            [
              "const months = [",
              ...[rows(lang).slice(2).reverse(), rows(lang).slice(0, 2).reverse()].flatMap(
                (month, i) => [
                  "  {",
                  `    name: ${JSON.stringify(MORE[lang].groups[i])},`,
                  "    invoices: [",
                  ...month.map((row) => `      ${literal(invoice(row))},`),
                  "    ],",
                  "  },",
                ],
              ),
              "];",
            ],
          ),
        ];
      },
    },
    {
      id: "pagination",
      title: { id: "Dengan halaman", en: "With pages" },
      description: {
        id: "Footer satu sel selebar semua kolom memuat rentang, Select untuk baris per halaman, dan Pagination. Mengganti jumlah baris kembali ke halaman 1.",
        en: "A Footer of one cell across every column holds the range, a Select for the rows per page, and Pagination. Changing the rows goes back to page 1.",
      },
      uses: ["Table", "Pagination", "paginationRange", "Select"],
      demo: (lang) => <Paged lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        const more = MORE[lang];
        const range =
          lang === "id" ? "{from}–{to} dari {invoices.length}" : "{from}–{to} of {invoices.length}";
        return [
          exampleFile(
            "Invoices",
            [
              'import { useState } from "react";',
              `import { Pagination, paginationRange } from "${importPath(setup, "pagination")}";`,
              `import { Select } from "${importPath(setup, "select")}";`,
              importLine(setup),
            ],
            [
              `<Table.Root aria-label="${t.caption}">`,
              ...indent(headerLines(t.columns)),
              "  <Table.Body>",
              "    {invoices.slice(from - 1, to).map((invoice) => (",
              "      <Table.Row key={invoice.id}>",
              "        <Table.Cell>{invoice.id}</Table.Cell>",
              "        <Table.Cell>{invoice.status}</Table.Cell>",
              "        <Table.Cell>{invoice.method}</Table.Cell>",
              "        <Table.Cell>{invoice.amount}</Table.Cell>",
              "      </Table.Row>",
              "    ))}",
              "  </Table.Body>",
              "  <Table.Footer>",
              "    <Table.Row>",
              "      <Table.Cell colSpan={4}>",
              '        <span className="table-pager">',
              `          <span>${range}</span>`,
              `          <span aria-hidden="true">${more.rows}</span>`,
              "          <Select.Root",
              '            size="sm"',
              "            value={String(pageSize)}",
              "            onValueChange={(value) => {",
              "              if (value === null) return;",
              "              setPageSize(Number(value));",
              "              setPage(1);",
              "            }}",
              "          >",
              `            <Select.Trigger aria-label="${more.rows}" />`,
              "            <Select.Popup>",
              "              {[5, 10, 20].map((size) => (",
              "                <Select.Item key={size} value={String(size)}>",
              "                  {size}",
              "                </Select.Item>",
              "              ))}",
              "            </Select.Popup>",
              "          </Select.Root>",
              `          <Pagination.Root aria-label="${more.pages}" size="sm">`,
              "            <Pagination.List>",
              "              <Pagination.Item>",
              "                <Pagination.Previous",
              '                  render={<button type="button" />}',
              `                  label="${more.previous}"`,
              "                  iconOnly",
              "                  disabled={page <= 1}",
              "                  onClick={() => setPage(page - 1)}",
              "                />",
              "              </Pagination.Item>",
              "              {paginationRange({ page, pageCount }).map((item, i) =>",
              '                item === "ellipsis" ? (',
              `                  <Pagination.Item key={\`ellipsis-\${i}\`}>`,
              "                    <Pagination.Ellipsis />",
              "                  </Pagination.Item>",
              "                ) : (",
              "                  <Pagination.Item key={item}>",
              "                    <Pagination.Link",
              '                      render={<button type="button" />}',
              "                      current={item === page}",
              "                      onClick={() => setPage(item)}",
              "                    >",
              "                      {item}",
              "                    </Pagination.Link>",
              "                  </Pagination.Item>",
              "                ),",
              "              )}",
              "              <Pagination.Item>",
              "                <Pagination.Next",
              '                  render={<button type="button" />}',
              `                  label="${more.next}"`,
              "                  iconOnly",
              "                  disabled={page >= pageCount}",
              "                  onClick={() => setPage(page + 1)}",
              "                />",
              "              </Pagination.Item>",
              "            </Pagination.List>",
              "          </Pagination.Root>",
              "        </span>",
              "      </Table.Cell>",
              "    </Table.Row>",
              "  </Table.Footer>",
              "</Table.Root>",
            ],
            [
              "  const [pageSize, setPageSize] = useState(5);",
              "  const [page, setPage] = useState(1);",
              "  const pageCount = Math.ceil(invoices.length / pageSize);",
              "  const from = (page - 1) * pageSize + 1;",
              "  const to = Math.min(page * pageSize, invoices.length);",
            ],
            [
              `const statuses = ${JSON.stringify([t.paid, t.pending, t.unpaid])};`,
              `const invoices = Array.from({ length: ${TOTAL} }, (_, i) => ({`,
              '  id: `INV-${String(i + 1).padStart(3, "0")}`,',
              "  status: statuses[i % 3],",
              `  method: i % 2 ? ${JSON.stringify(t.transfer)} : ${JSON.stringify(t.card)},`,
              "  amount: `$${(100 + ((i * 70) % 450)).toFixed(2)}`,",
              "}));",
            ],
          ),
        ];
      },
    },
  ],
  anatomy: {
    specimen: (lang) => <Specimen lang={lang} />,
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-table",
      note: {
        id: "Kartu: warna panel, bayangan permukaan, dan radius. Isinya terpotong mengikuti sudut; data-layout, data-size.",
        en: "The card: the panel fill, the surface shadow, and the radius. Its content is clipped to the corners; data-layout, data-size.",
      },
      tokens: {
        "--ow-panel": "--_panel",
        "--ow-surface-shadow": "--_shadow",
        "--ow-radius": "--_radius",
        "--ow-fg": "--_fg",
      },
    },
    {
      name: "Caption",
      selector: ".ow-table__caption",
      note: {
        id: "Judul kecil di atas kartu, bukan di dalamnya; menamai tabel.",
        en: "A small title above the card, not inside it; it names the table.",
      },
      tokens: { "--ow-muted": "--_muted" },
    },
    {
      name: "Header",
      selector: ".ow-table__header",
      note: {
        id: "Baris judul kolom, di atas tint 4% dari warna teks milik tabel. Bertumpuk, ia tetap ada untuk pembaca layar.",
        en: "The column headings, on the table's 4% tint of the text color. Stacked, it stays for screen readers.",
      },
      tokens: { "--ow-line": "--_line" },
    },
    {
      name: "Head",
      selector: ".ow-table__head",
      note: {
        id: 'Sel judul (th): teks muted 13px, bobot 500, scope="col". Teksnya melabeli sel kolom itu saat bertumpuk.',
        en: 'A heading cell (th): 13px muted text at weight 500, scope="col". Its text labels that column\'s cells when stacked.',
      },
      tokens: { "--ow-muted": "--_muted" },
    },
    {
      name: "Body",
      selector: ".ow-table__body:not(.ow-table__expandable)",
      note: {
        id: "Baris data, lembaran berwarna panel: baris pertamanya punya garis tipis di atas yang melengkung di kedua ujung (radius kartu dikurangi 4px), dan baris dipisah garis tipis kecuali setelah yang terakhir.",
        en: "The data rows, a sheet of the panel color: its first row has a hairline above that curves down at both ends (the card's radius less 4px), and rows are split by hairlines except after the last.",
      },
    },
    {
      name: "Row",
      selector: ".ow-table__body:not(.ow-table__expandable) .ow-table__row",
      note: {
        id: "Satu baris. Bertumpuk, ia menjadi blok dengan sel pertama sebagai judul.",
        en: "One row. Stacked, it is a block whose first cell is the title.",
      },
    },
    {
      name: "Cell",
      selector: ".ow-table__body:not(.ow-table__expandable) .ow-table__cell",
      note: {
        id: "Sel data (td): padding 10px 14px, rata atas, teks 14px.",
        en: "A data cell (td): 10px 14px of padding, top-aligned, 14px text.",
      },
    },
    {
      name: "Expandable",
      selector: ".ow-table__expandable",
      note: {
        id: "Baris yang bisa dibuka: tbody sendiri berisi barisnya dan panelnya, sebuah Collapsible (open, defaultOpen, onOpenChange, disabled). Garis tipis barisnya digambar oleh sel panel.",
        en: "A row that opens: a tbody of its own holding the row and its panel, a Collapsible (open, defaultOpen, onOpenChange, disabled). The row's hairline is drawn by the panel's cell.",
      },
    },
    {
      name: "Trigger",
      selector: ".ow-table__trigger",
      note: {
        id: "Table.ExpandableTrigger: judul baris sebagai tombol yang terbaca seperti teks. Area kliknya (::after) menutupi seluruh baris, tempat hover, tekan, dan cincin fokus tampil. Chevron di ujung baris hanya penanda, dan kolom terakhir menyisakan ruang untuknya.",
        en: "Table.ExpandableTrigger: the row's title as a button that reads as text. Its hit area (::after) covers the whole row, where the hover, the press, and the focus ring show. The chevron at the row's end is only a sign, and the last column keeps room for it.",
      },
      tokens: { "--ow-muted": "--_muted", "--ow-focus": "--_focus" },
    },
    {
      name: "Panel",
      selector: ".ow-table__panel-cell",
      note: {
        id: "Table.ExpandablePanel: satu sel selebar semua kolom (dihitung dari baris di atasnya, atau colSpan), tingginya bergerak seperti panel Collapsible. Isinya tidak pernah melebarkan kolom.",
        en: "Table.ExpandablePanel: one cell across every column (counted from the row above, or colSpan), whose height moves as a Collapsible's panel. Its content never widens the columns.",
      },
      tokens: { "--ow-line": "--_line" },
    },
    {
      name: "GroupLabel",
      selector: ".ow-table__group-label",
      note: {
        id: 'Label kelompok: baris pertama sebuah Body, satu th selebar semua kolom dengan scope="rowgroup". Pita tint 4% di atas panel, teks muted 12px.',
        en: 'A group\'s label: the first row of a Body, one th across every column with scope="rowgroup". A band of the 4% tint on the panel, 12px muted text.',
      },
      tokens: { "--ow-muted": "--_muted", "--ow-line": "--_line" },
    },
    {
      name: "Footer",
      selector: ".ow-table__footer",
      note: {
        id: "Baris penutup seperti total, di dalam lembaran dengan garis tipis di atasnya.",
        en: "Closing rows such as a total, in the sheet with a hairline above.",
      },
    },
  ],
});

export default function TablePage(props: ExamplePageProps) {
  return <ComponentPage definition={tableDefinition} {...props} />;
}
